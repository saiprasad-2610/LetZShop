import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
  RefreshCw,
  Info,
  Check,
  AlertTriangle,
  Image as ImageIcon,
  FolderOpen,
  Sparkles,
  Plus,
} from 'lucide-react';
import { formatPaise } from '@simply/ui';
import { validateProductImageFile } from '@simply/validation';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  api: any;
  categories: any[];
}

interface LocalMatchedImage {
  id: string;
  file: File;
  mimeType: string;
  previewUrl: string;
  matchSource: 'EXCEL' | 'SKU' | 'NAME' | 'MANUAL';
}

interface ParsedProductRow {
  rowKey: string;
  name: string;
  sku?: string;
  categoryName?: string;
  pricePaise?: number;
  compareAtPricePaise?: number;
  stock?: number;
  description?: string;
  mode?: string;
  status?: string;
  minOrderQuantity?: number;
  leadTimeDays?: number;
  imageUrl?: string;
  imageRefs: string[]; // Local filenames or external URLs from Excel
  externalUrls: string[]; // Verified http/https URLs from Excel
  localImages: LocalMatchedImage[]; // Local files attached from PC (max 3)
  specificationsText?: string;
}

interface UnmatchedLocalImage {
  id: string;
  file: File;
  mimeType: string;
  previewUrl: string;
}

const MAX_IMAGES_PER_PRODUCT = 3;

const normalizeToken = (val: string): string =>
  val
    .toLowerCase()
    .trim()
    .replace(/\.[^/.]+$/, '') // strip extension
    .replace(/(?:[_-]?(?:\d+|front|back|side|main|img|pic)|\(\d+\))$/i, '') // strip trailing _1, -2, (1), _front
    .replace(/[^a-z0-9]/g, '');

const normalizeExactFilename = (val: string): string => {
  const base = val.split(/[\\/]/).pop() || val;
  return base.trim().toLowerCase();
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function BulkProductImportModal({
  isOpen,
  onClose,
  onSuccess,
  api,
  categories,
}: BulkImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localImagesInputRef = useRef<HTMLInputElement>(null);
  const localFolderInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedProductRow[]>([]);
  const [unmatchedImages, setUnmatchedImages] = useState<UnmatchedLocalImage[]>([]);
  const [isDraggingImages, setIsDraggingImages] = useState(false);

  const [updateExisting, setUpdateExisting] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);
  const [imageWarning, setImageWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<any | null>(null);

  // Revoke object URLs on unmount to avoid browser memory leaks
  const previewUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current = [];
    };
  }, []);

  if (!isOpen) return null;

  const trackPreviewUrl = (fileObj: File): string => {
    const url = URL.createObjectURL(fileObj);
    previewUrlsRef.current.push(url);
    return url;
  };

  // Generate and download a sample CSV/Excel template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Product Name': 'Assam CTC Golden Chai',
        'SKU': 'TEA-CTC-001',
        'Category': categories[0]?.name || 'Beverages',
        'Selling Price (INR)': 349,
        'Compare Price (INR)': 449,
        'Stock Quantity': 50,
        'Description': 'Strong aromatic orthodox Assam CTC black tea blend.',
        'Selling Mode': 'SELL_ONLINE',
        'Status': 'PUBLISHED',
        'Min Order Quantity': 1,
        'Lead Time (Days)': 2,
        'Image URL': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800',
        'Specifications': 'Weight: 500g | Packaging: Pouch',
      },
      {
        'Product Name': 'Darjeeling White Peony Tea',
        'SKU': 'TEA-WHT-002',
        'Category': categories[0]?.name || 'Beverages',
        'Selling Price (INR)': 799,
        'Compare Price (INR)': 999,
        'Stock Quantity': 30,
        'Description': 'Delicate first-flush white tea packed in luxury tins.',
        'Selling Mode': 'SELL_ONLINE',
        'Status': 'PUBLISHED',
        'Min Order Quantity': 1,
        'Lead Time (Days)': 3,
        'Image URL': 'TEA-WHT-002.jpg',
        'Specifications': 'Weight: 100g | Grade: Organic',
      },
      {
        'Product Name': 'B2B Industrial Tea Packaging Bag (Bulk)',
        'SKU': 'PKG-TEA-BAG-01',
        'Category': 'Packaging',
        'Selling Price (INR)': 0,
        'Compare Price (INR)': '',
        'Stock Quantity': 1000,
        'Description': 'Heavy duty foil laminated 25kg tea bulk sacks.',
        'Selling Mode': 'ENQUIRY_ONLY',
        'Status': 'PUBLISHED',
        'Min Order Quantity': 100,
        'Lead Time (Days)': 7,
        'Image URL': '',
        'Specifications': 'Capacity: 25kg | Material: Aluminum Foil',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products Template');
    XLSX.writeFile(workbook, 'LetZShop_Bulk_Product_Template.xlsx');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setError(null);
    setImageWarning(null);
    setImportResult(null);
    setFile(selected);
    parseFile(selected);
  };

  const parseFile = async (fileToParse: File) => {
    setParsing(true);
    setError(null);
    try {
      const buffer = await fileToParse.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const rawJson: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      if (!rawJson || rawJson.length === 0) {
        throw new Error('The uploaded file is empty. Please add product rows to import.');
      }

      const rows: ParsedProductRow[] = rawJson.map((row: any, idx: number) => {
        const name = (
          row['Product Name'] ||
          row['product_name'] ||
          row['Name'] ||
          row['Title'] ||
          row['name'] ||
          ''
        )
          .toString()
          .trim();

        const sku = (
          row['SKU'] ||
          row['sku'] ||
          row['Item Code'] ||
          row['Barcode'] ||
          ''
        )
          .toString()
          .trim();

        const categoryName = (
          row['Category'] ||
          row['category'] ||
          row['Category Name'] ||
          ''
        )
          .toString()
          .trim();

        const rawPrice =
          row['Selling Price (INR)'] ||
          row['Price'] ||
          row['price'] ||
          row['Price (INR)'] ||
          row['Price INR'] ||
          0;
        const pricePaise = Math.round(Number(rawPrice || 0) * 100);

        const rawCompare =
          row['Compare Price (INR)'] ||
          row['Compare At Price'] ||
          row['compare_at_price'] ||
          row['MRP'] ||
          '';
        const compareAtPricePaise =
          rawCompare !== '' && !isNaN(Number(rawCompare))
            ? Math.round(Number(rawCompare) * 100)
            : undefined;

        const rawStock =
          row['Stock Quantity'] ||
          row['Stock'] ||
          row['stock'] ||
          row['Quantity'] ||
          0;
        const stock = Math.max(0, parseInt(rawStock || '0', 10));

        const description = (
          row['Description'] ||
          row['description'] ||
          row['Details'] ||
          ''
        )
          .toString()
          .trim();

        const rawMode = (
          row['Selling Mode'] ||
          row['Mode'] ||
          row['mode'] ||
          'SELL_ONLINE'
        )
          .toString()
          .trim()
          .toUpperCase();
        const mode = ['SELL_ONLINE', 'ENQUIRY_ONLY', 'SELL_AND_ENQUIRY'].includes(rawMode)
          ? rawMode
          : 'SELL_ONLINE';

        const rawStatus = (
          row['Status'] ||
          row['status'] ||
          'PUBLISHED'
        )
          .toString()
          .trim()
          .toUpperCase();
        const status = ['PUBLISHED', 'DRAFT', 'ACTIVE'].includes(rawStatus)
          ? rawStatus
          : 'PUBLISHED';

        const rawMoq = row['Min Order Quantity'] || row['MOQ'] || 1;
        const minOrderQuantity = Math.max(1, parseInt(rawMoq || '1', 10));

        const rawLead = row['Lead Time (Days)'] || row['Lead Time'] || '';
        const leadTimeDays = rawLead !== '' ? parseInt(rawLead, 10) : undefined;

        const rawImageField = (
          row['Image URL'] ||
          row['Image'] ||
          row['Image Filename'] ||
          row['image_url'] ||
          row['Images'] ||
          ''
        )
          .toString()
          .trim();

        const imageRefs = rawImageField
          ? rawImageField
            .split(/[,;\n]/)
            .map((item: string) => item.trim())
            .filter(Boolean)
          : [];

        const externalUrls = imageRefs
          .filter((item: string) => /^https?:\/\//i.test(item))
          .slice(0, MAX_IMAGES_PER_PRODUCT);

        const specificationsText = (
          row['Specifications'] ||
          row['Specs'] ||
          row['specifications'] ||
          ''
        )
          .toString()
          .trim();

        return {
          rowKey: `row-${idx}-${Date.now()}`,
          name,
          sku: sku || undefined,
          categoryName: categoryName || undefined,
          pricePaise,
          compareAtPricePaise,
          stock,
          description: description || undefined,
          mode,
          status,
          minOrderQuantity,
          leadTimeDays,
          imageUrl: externalUrls.length > 0 ? externalUrls.join(',') : undefined,
          imageRefs,
          externalUrls,
          localImages: [],
          specificationsText: specificationsText || undefined,
        };
      });

      const validRows = rows.filter((r) => r.name.length > 0);
      if (validRows.length === 0) {
        throw new Error('No valid products found. Ensure each row has a "Product Name".');
      }

      setParsedRows(validRows);
      setUnmatchedImages([]);
    } catch (err: any) {
      setError(err.message || 'Failed to read spreadsheet file.');
      setParsedRows([]);
    } finally {
      setParsing(false);
    }
  };

  /**
   * Smart Local Image Matcher:
   * 1. Excel Image column match (exact filename or basename)
   * 2. SKU match (exact or base before _1 / -2)
   * 3. Product Name match (normalized slug)
   */
  const handleBulkLocalImages = async (filesInput: FileList | File[] | null) => {
    const fileArray = Array.isArray(filesInput) ? filesInput : Array.from(filesInput || []);
    if (fileArray.length === 0 || parsedRows.length === 0) return;
    setImageWarning(null);

    const rejectedReasons: string[] = [];
    const validFiles: Array<{ file: File; mimeType: string }> = [];

    for (const candidate of fileArray) {
      if (!/\.(jpe?g|png|webp)$/i.test(candidate.name)) continue;
      const check = await validateProductImageFile(candidate);
      if (!check.isValid) {
        rejectedReasons.push(`${candidate.name}: ${check.error || 'Invalid image'}`);
        continue;
      }
      validFiles.push({ file: candidate, mimeType: check.mimeType || candidate.type || 'image/jpeg' });
    }

    if (validFiles.length === 0) {
      setImageWarning(
        rejectedReasons[0] || 'No valid JPG, PNG, or WebP images found (max 5MB per image).'
      );
      return;
    }

    const updatedRows = parsedRows.map((row) => ({
      ...row,
      localImages: [...row.localImages],
    }));
    const newlyUnmatched: UnmatchedLocalImage[] = [];

    for (const { file: imgFile, mimeType } of validFiles) {
      const exactFileName = normalizeExactFilename(imgFile.name);
      const baseFileName = exactFileName.replace(/\.[^/.]+$/, '');
      const normalizedFileToken = normalizeToken(imgFile.name);

      let matchedRowIdx = -1;
      let matchSource: LocalMatchedImage['matchSource'] = 'EXCEL';

      // Priority 1: Match Excel Image column token(s)
      matchedRowIdx = updatedRows.findIndex((row) => {
        if (row.localImages.length >= MAX_IMAGES_PER_PRODUCT) return false;
        return row.imageRefs.some((ref) => {
          if (/^https?:\/\//i.test(ref)) return false;
          const cleanRef = normalizeExactFilename(ref);
          const refBase = cleanRef.replace(/\.[^/.]+$/, '');
          return cleanRef === exactFileName || refBase === baseFileName;
        });
      });

      // Priority 2: Match SKU (e.g. TEA-CTC-001.jpg or TEA-CTC-001_2.png)
      if (matchedRowIdx === -1) {
        matchSource = 'SKU';
        matchedRowIdx = updatedRows.findIndex((row) => {
          if (!row.sku || row.localImages.length >= MAX_IMAGES_PER_PRODUCT) return false;
          const skuToken = row.sku.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!skuToken) return false;
          return (
            normalizedFileToken === skuToken ||
            baseFileName === row.sku.toLowerCase() ||
            baseFileName.startsWith(`${row.sku.toLowerCase()}_`) ||
            baseFileName.startsWith(`${row.sku.toLowerCase()}-`)
          );
        });
      }

      // Priority 3: Match normalized Product Name
      if (matchedRowIdx === -1) {
        matchSource = 'NAME';
        matchedRowIdx = updatedRows.findIndex((row) => {
          if (row.localImages.length >= MAX_IMAGES_PER_PRODUCT) return false;
          const nameToken = normalizeToken(row.name);
          return Boolean(nameToken) && normalizedFileToken === nameToken;
        });
      }

      if (matchedRowIdx !== -1) {
        const targetRow = updatedRows[matchedRowIdx];
        const alreadyAttached = targetRow.localImages.some(
          (img) => img.file.name === imgFile.name && img.file.size === imgFile.size
        );
        if (!alreadyAttached && targetRow.localImages.length < MAX_IMAGES_PER_PRODUCT) {
          targetRow.localImages.push({
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            file: imgFile,
            mimeType,
            previewUrl: trackPreviewUrl(imgFile),
            matchSource,
          });
        }
      } else {
        newlyUnmatched.push({
          id: `unmatched-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file: imgFile,
          mimeType,
          previewUrl: trackPreviewUrl(imgFile),
        });
      }
    }

    setParsedRows(updatedRows);
    if (newlyUnmatched.length > 0) {
      setUnmatchedImages((prev) => [...prev, ...newlyUnmatched]);
    }
    if (rejectedReasons.length > 0) {
      setImageWarning(`${rejectedReasons.length} file(s) skipped: ${rejectedReasons[0]}`);
    }
  };

  const handleRowLocalImagePick = async (
    targetKey: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    // Snapshot FileList BEFORE clearing input value (live FileList clears in Chromium when value='')
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0 || !targetKey) return;

    setImageWarning(null);
    const rowIdx = parsedRows.findIndex((r) => r.rowKey === targetKey);
    if (rowIdx === -1) return;

    const currentCount = parsedRows[rowIdx].localImages.length;
    const slotsLeft = MAX_IMAGES_PER_PRODUCT - currentCount;
    if (slotsLeft <= 0) {
      setImageWarning('Maximum 3 local images allowed per product.');
      return;
    }

    const toAdd: LocalMatchedImage[] = [];
    for (const candidate of picked.slice(0, slotsLeft)) {
      const check = await validateProductImageFile(candidate);
      if (!check.isValid) {
        setImageWarning(`${candidate.name}: ${check.error || 'Invalid image'}`);
        continue;
      }
      toAdd.push({
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: candidate,
        mimeType: check.mimeType || candidate.type || 'image/jpeg',
        previewUrl: trackPreviewUrl(candidate),
        matchSource: 'MANUAL',
      });
    }

    if (toAdd.length > 0) {
      setParsedRows((prev) =>
        prev.map((row) =>
          row.rowKey === targetKey
            ? { ...row, localImages: [...row.localImages, ...toAdd].slice(0, MAX_IMAGES_PER_PRODUCT) }
            : row
        )
      );
    }
  };

  const handleAssignUnmatchedToRow = (unmatchedId: string, rowKey: string) => {
    if (!rowKey) return;
    const item = unmatchedImages.find((u) => u.id === unmatchedId);
    if (!item) return;

    const targetRow = parsedRows.find((r) => r.rowKey === rowKey);
    if (!targetRow || targetRow.localImages.length >= MAX_IMAGES_PER_PRODUCT) {
      setImageWarning('This product already has the maximum of 3 images.');
      return;
    }

    setParsedRows((prev) =>
      prev.map((r) =>
        r.rowKey === rowKey
          ? {
            ...r,
            localImages: [
              ...r.localImages,
              {
                id: item.id,
                file: item.file,
                mimeType: item.mimeType,
                previewUrl: item.previewUrl,
                matchSource: 'MANUAL',
              },
            ],
          }
          : r
      )
    );
    setUnmatchedImages((prev) => prev.filter((u) => u.id !== unmatchedId));
  };

  const handleRemoveRowLocalImage = (rowKey: string, imageId: string) => {
    setParsedRows((prev) =>
      prev.map((row) =>
        row.rowKey === rowKey
          ? { ...row, localImages: row.localImages.filter((img) => img.id !== imageId) }
          : row
      )
    );
  };

  const handleStartImport = async () => {
    if (parsedRows.length === 0) return;
    setImporting(true);
    setError(null);
    setImageWarning(null);
    setImportResult(null);

    try {
      // 1. Collect all unique local images to upload
      const uploadTasks: Array<{ rowIndex: number; file: File; mimeType: string; altText: string }> = [];
      parsedRows.forEach((row, rowIndex) => {
        row.localImages.forEach((img) => {
          uploadTasks.push({ rowIndex, file: img.file, mimeType: img.mimeType, altText: row.name });
        });
      });

      const uploadedAssetIdsByRow = new Map<number, string[]>();

      if (uploadTasks.length > 0) {
        setUploadProgress({ done: 0, total: uploadTasks.length });
        const BATCH_SIZE = 4;
        let completed = 0;

        for (let i = 0; i < uploadTasks.length; i += BATCH_SIZE) {
          const batch = uploadTasks.slice(i, i + BATCH_SIZE);
          await Promise.all(
            batch.map(async (task) => {
              const base64Data = await fileToBase64(task.file);
              const res = await api.media.uploadMediaAsset({
                filename: task.file.name,
                mimeType: task.mimeType || task.file.type || 'image/jpeg',
                base64Data,
                altText: task.altText,
              });
              if (res?.id) {
                const existingIds = uploadedAssetIdsByRow.get(task.rowIndex) || [];
                existingIds.push(res.id);
                uploadedAssetIdsByRow.set(task.rowIndex, existingIds);
              }
              completed++;
              setUploadProgress({ done: completed, total: uploadTasks.length });
            })
          );
        }
      }

      setUploadProgress(null);

      // 2. Build clean API payload (omitting UI-only blob fields)
      const payloadProducts = parsedRows.map((row, idx) => ({
        name: row.name,
        sku: row.sku,
        categoryName: row.categoryName,
        pricePaise: row.pricePaise,
        compareAtPricePaise: row.compareAtPricePaise,
        stock: row.stock,
        description: row.description,
        mode: row.mode,
        status: row.status,
        minOrderQuantity: row.minOrderQuantity,
        leadTimeDays: row.leadTimeDays,
        imageUrl: row.imageUrl,
        mediaAssetIds: uploadedAssetIdsByRow.get(idx),
        specificationsText: row.specificationsText,
      }));

      const res = await api.catalog.bulkImport({
        products: payloadProducts,
        updateExisting,
      });
      setImportResult(res);
      if (res.successful > 0) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Bulk import failed. Please verify your plan permissions.');
    } finally {
      setUploadProgress(null);
      setImporting(false);
    }
  };

  const handleReset = () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
    setFile(null);
    setParsedRows([]);
    setUnmatchedImages([]);
    setImportResult(null);
    setImageWarning(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const rowsWithImagesCount = parsedRows.filter(
    (r) => r.localImages.length > 0 || r.externalUrls.length > 0
  ).length;
  const totalLocalFilesCount = parsedRows.reduce((acc, r) => acc + r.localImages.length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Hidden shared inputs */}
        <input
          ref={localImagesInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = '';
            handleBulkLocalImages(files);
          }}
          className="hidden"
        />
        <input
          ref={localFolderInputRef}
          type="file"
          multiple
          {...({ webkitdirectory: '', directory: '' } as any)}
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = '';
            handleBulkLocalImages(files);
          }}
          className="hidden"
        />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-emerald-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Bulk Product Import</h2>
              <p className="text-xs text-gray-500">
                Upload Excel/CSV and attach local product images directly from your computer
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Import Issue</p>
                <p className="mt-0.5 text-red-700">{error}</p>
              </div>
            </div>
          )}

          {imageWarning && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-amber-900 text-xs">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{imageWarning}</span>
              </div>
              <button
                type="button"
                onClick={() => setImageWarning(null)}
                className="text-amber-700 hover:text-amber-900 font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Results Summary if finished */}
          {importResult && (
            <div className="p-5 rounded-2xl border bg-gray-50 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  <h3 className="font-bold text-gray-900 text-base">Import Batch Completed</h3>
                </div>
                {importResult.planLimitReached && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Plan Limit Reached
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-white rounded-xl border border-gray-200">
                  <span className="block text-2xl font-black text-gray-900">
                    {importResult.totalRows}
                  </span>
                  <span className="text-xs font-medium text-gray-500">Total Rows</span>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="block text-2xl font-black text-emerald-700">
                    {importResult.successful}
                  </span>
                  <span className="text-xs font-medium text-emerald-700">Success</span>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <span className="block text-2xl font-black text-amber-700">
                    {importResult.skipped}
                  </span>
                  <span className="text-xs font-medium text-amber-700">Skipped</span>
                </div>
                <div className="p-3 bg-red-50 rounded-xl border border-red-200">
                  <span className="block text-2xl font-black text-red-700">
                    {importResult.failed}
                  </span>
                  <span className="text-xs font-medium text-red-700">Failed</span>
                </div>
              </div>

              <div className="max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 text-xs">
                {importResult.results.map((r: any, idx: number) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-gray-400">#{r.rowNumber}</span>
                      <span className="font-semibold text-gray-900">{r.name}</span>
                      {r.sku && (
                        <span className="font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                          {r.sku}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {r.status === 'SUCCESS' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                          {r.action === 'CREATED' ? 'Added' : 'Updated'}
                        </span>
                      )}
                      {r.status === 'SKIPPED' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium" title={r.error}>
                          Skipped: {r.error}
                        </span>
                      )}
                      {r.status === 'FAILED' && (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-medium" title={r.error}>
                          Error: {r.error}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  Import Another File
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {!importResult && (
            <>
              {/* Step 1: Download Template */}
              <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-emerald-950 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-emerald-600" /> Need our sample format?
                  </h4>
                  <p className="text-xs text-emerald-800">
                    In the Excel <strong>Image URL</strong> column, you can put web links <strong>OR local filenames</strong> (like <code className="bg-white/80 px-1 rounded">TEA-WHT-002.jpg</code>), or name files after SKU / Product Name!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all shrink-0 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" /> Download Template
                </button>
              </div>

              {/* Step 2: Upload Spreadsheet Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 hover:border-emerald-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-emerald-50/30 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="mx-auto w-11 h-11 rounded-2xl bg-white shadow-sm border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-emerald-600 group-hover:border-emerald-200 transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="mt-2.5 text-sm font-bold text-gray-900">
                  {file ? file.name : 'Click to select Excel or CSV file'}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Supports .xlsx, .xls, or .csv (up to 500 products per batch)
                </p>
              </div>

              {/* Options */}
              <div className="p-4 rounded-xl border border-gray-200 bg-white">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={updateExisting}
                    onChange={(e) => setUpdateExisting(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                  />
                  <div>
                    <span className="text-sm font-semibold text-gray-900">
                      Update existing products when matched by SKU
                    </span>
                    <p className="text-xs text-gray-500">
                      If enabled, rows matching an existing SKU in your store will update price, stock, images, and descriptions instead of being skipped.
                    </p>
                  </div>
                </label>
              </div>

              {/* Step 3: Smart Local Image Bulk Matcher */}
              {parsedRows.length > 0 && (
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImages(true);
                    }}
                    onDragLeave={() => setIsDraggingImages(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImages(false);
                      handleBulkLocalImages(e.dataTransfer.files);
                    }}
                    className={`rounded-2xl border-2 border-dashed p-5 transition-all ${isDraggingImages
                      ? 'border-blue-500 bg-blue-50/70'
                      : 'border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-emerald-50/30'
                      }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-sm shrink-0">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-gray-900">
                              Smart Local Image Auto-Matcher
                            </h4>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                              Up to 3 Photos / Product
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            Drop your product photos or select a folder from your PC. We automatically match them by <strong>Excel filename</strong>, <strong>SKU</strong> (e.g. <code className="bg-gray-100 px-1 rounded">TEA-CTC-001.jpg</code>), or <strong>Product Name</strong> — or attach photos directly on any row below.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => localImagesInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Select Images</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => localFolderInputRef.current?.click()}
                          className="px-3.5 py-2 rounded-xl bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-xs font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                          <span>Select Folder</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Unmatched Images Helper Tray */}
                  {unmatchedImages.length > 0 && (
                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-900">
                          {unmatchedImages.length} Local Image{unmatchedImages.length > 1 ? 's' : ''} Need Manual Assignment
                        </span>
                        <button
                          type="button"
                          onClick={() => setUnmatchedImages([])}
                          className="text-[11px] font-semibold text-amber-700 hover:underline"
                        >
                          Clear Unmatched
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                        {unmatchedImages.map((img) => (
                          <div
                            key={img.id}
                            className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-amber-200/80"
                          >
                            <img
                              src={img.previewUrl}
                              alt={img.file.name}
                              className="w-10 h-10 rounded-md object-cover border border-gray-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-[11px] font-medium text-gray-800 truncate" title={img.file.name}>
                                {img.file.name}
                              </p>
                              <select
                                defaultValue=""
                                onChange={(e) => handleAssignUnmatchedToRow(img.id, e.target.value)}
                                className="w-full text-[11px] rounded-md border border-gray-300 bg-gray-50 px-2 py-1 text-gray-700 focus:border-emerald-500 focus:outline-none"
                              >
                                <option value="" disabled>
                                  Assign to product...
                                </option>
                                {parsedRows.map((r) => (
                                  <option
                                    key={r.rowKey}
                                    value={r.rowKey}
                                    disabled={r.localImages.length >= MAX_IMAGES_PER_PRODUCT}
                                  >
                                    {r.name} {r.sku ? `(${r.sku})` : ''}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Preview Table Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <span>Ready to Import:</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs">
                        {parsedRows.length} Products
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs">
                        {rowsWithImagesCount}/{parsedRows.length} With Images ({totalLocalFilesCount} local)
                      </span>
                    </h4>
                    <span className="text-xs text-gray-500">Scroll to review & attach local photos per row</span>
                  </div>

                  {/* Interactive Preview Table */}
                  <div className="max-h-72 overflow-y-auto overflow-x-auto rounded-xl border border-gray-200 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="px-3 py-2.5">Product Images</th>
                          <th className="px-3 py-2.5">Name</th>
                          <th className="px-3 py-2.5">SKU</th>
                          <th className="px-3 py-2.5">Category</th>
                          <th className="px-3 py-2.5">Price</th>
                          <th className="px-3 py-2.5">Stock</th>
                          <th className="px-3 py-2.5">Mode</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700">
                        {parsedRows.map((r) => (
                          <tr key={r.rowKey} className="hover:bg-gray-50/70">
                            <td className="px-3 py-2 min-w-[175px]">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {r.localImages.map((img) => (
                                  <div
                                    key={img.id}
                                    className="relative group w-9 h-9 rounded-lg overflow-hidden border border-emerald-300 bg-gray-50 shrink-0"
                                    title={`${img.file.name} (${img.matchSource})`}
                                  >
                                    <img
                                      src={img.previewUrl}
                                      alt={img.file.name}
                                      className="w-full h-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveRowLocalImage(r.rowKey, img.id)}
                                      className="absolute inset-0 bg-black/55 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                                      title="Remove image"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}

                                {r.localImages.length === 0 &&
                                  r.externalUrls.map((url, idx) => (
                                    <div
                                      key={idx}
                                      className="w-9 h-9 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shrink-0"
                                      title={url}
                                    >
                                      <img
                                        src={url}
                                        alt={r.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  ))}

                                {r.localImages.length < MAX_IMAGES_PER_PRODUCT && (
                                  <label
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-dashed border-gray-300 hover:border-emerald-500 hover:bg-emerald-50/50 text-[11px] font-semibold text-gray-600 hover:text-emerald-700 transition cursor-pointer"
                                    title="Pick local image from your computer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Photo</span>
                                    <input
                                      type="file"
                                      multiple
                                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                      onChange={(e) => handleRowLocalImagePick(r.rowKey, e)}
                                      className="hidden"
                                    />
                                  </label>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2.5 font-medium text-gray-900 max-w-[180px] truncate">
                              {r.name}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-gray-500">
                              {r.sku || '—'}
                            </td>
                            <td className="px-3 py-2.5 text-gray-600">
                              {r.categoryName || 'Uncategorized'}
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-emerald-700">
                              {r.pricePaise ? formatPaise(r.pricePaise) : '₹0'}
                            </td>
                            <td className="px-3 py-2.5">
                              {r.stock !== undefined ? r.stock : 0}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-gray-100 text-gray-700">
                                {r.mode}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer actions */}
        {!importResult && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 space-y-2.5">
            {uploadProgress && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-blue-700">
                  <span>Uploading local images securely to store media...</span>
                  <span>
                    {uploadProgress.done} / {uploadProgress.total}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-200"
                    style={{
                      width: `${Math.round((uploadProgress.done / uploadProgress.total) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                disabled={importing}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartImport}
                disabled={parsedRows.length === 0 || importing || parsing}
                className="px-6 py-2.5 text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {importing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    {uploadProgress
                      ? `Uploading Photos (${uploadProgress.done}/${uploadProgress.total})...`
                      : `Importing (${parsedRows.length})...`}
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Import {parsedRows.length > 0 ? `${parsedRows.length} Products` : ''}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
