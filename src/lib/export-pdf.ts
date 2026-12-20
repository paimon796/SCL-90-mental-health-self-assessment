"use client";

export interface ExportPdfOptions {
  element: HTMLElement;
  filename: string;
}

interface BlockRange {
  top: number;
  bottom: number;
}

/**
 * 将报告容器导出为高清多页 A4 PDF 并触发下载。
 * 核心保障：
 * 1. 强制清零容器 margin，彻底解决 mx-auto 导致内容右偏、右侧被裁切的问题；
 * 2. 读取 DOM 区块与子行边界进行智能分页，避免卡片、图表、文字被拦腰截断。
 */
export async function exportElementToPdf({
  element,
  filename,
}: ExportPdfOptions): Promise<void> {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import("html-to-image"),
    import("jspdf"),
  ]);

  const containerRect = element.getBoundingClientRect();
  const renderWidth = Math.ceil(element.offsetWidth || containerRect.width);
  const renderHeight = Math.ceil(element.scrollHeight || containerRect.height);

  // 收集一级区块和可拆分子行在容器内的相对纵向范围（CSS 像素）
  const rawBlocks = collectBreakableRanges(element, containerRect.top);

  const filter = (node: HTMLElement) => {
    if (node instanceof HTMLElement && node.classList?.contains("no-print")) {
      return false;
    }
    return true;
  };

  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    width: renderWidth,
    height: renderHeight,
    backgroundColor: "#f7faf8",
    filter,
    style: {
      margin: "0",
      marginLeft: "0",
      marginRight: "0",
      marginTop: "0",
      marginBottom: "0",
      maxWidth: "none",
      width: `${renderWidth}px`,
      boxSizing: "border-box",
      transform: "none",
    },
  });

  const img = await loadImage(dataUrl);
  const scaleY = img.height / Math.max(1, renderHeight);

  const blocks: BlockRange[] = rawBlocks.map((b) => ({
    top: Math.max(0, Math.round(b.top * scaleY)),
    bottom: Math.min(img.height, Math.round(b.bottom * scaleY)),
  }));

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const margin = 10; // 四周留白 10mm
  const contentWidthMm = pageWidth - margin * 2; // 190mm
  const contentHeightMm = pageHeight - margin * 2; // 277mm

  const pxPerMm = img.width / contentWidthMm;
  const pageMaxPx = Math.floor(contentHeightMm * pxPerMm);
  const gapPaddingPx = Math.round(6 * scaleY);
  const minTailPx = Math.round(16 * scaleY);

  const slices = computeSmartSlices(
    img.height,
    pageMaxPx,
    blocks,
    gapPaddingPx,
    minTailPx
  );

  slices.forEach((slice, pageIndex) => {
    const sliceHeightPx = slice.end - slice.start;
    if (sliceHeightPx <= 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = sliceHeightPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("浏览器 Canvas 初始化失败");
    }

    ctx.fillStyle = "#f7faf8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      img,
      0,
      slice.start,
      img.width,
      sliceHeightPx,
      0,
      0,
      img.width,
      sliceHeightPx
    );

    const sliceDataUrl = canvas.toDataURL("image/png");
    const sliceHeightMm = sliceHeightPx / pxPerMm;

    if (pageIndex > 0) {
      pdf.addPage();
    }
    pdf.addImage(
      sliceDataUrl,
      "PNG",
      margin,
      margin,
      contentWidthMm,
      sliceHeightMm,
      undefined,
      "FAST"
    );
  });

  const safeName = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  pdf.save(safeName);
}

/**
 * 收集容器内用于安全分页的原子区块区间：
 * - 对于常规卡片/图表/段落，将其整体视为不可切断区块；
 * - 若某区块本身极高（如 10 因子列表），尝试细分其子项，避免把单行文字拦腰切开。
 */
function collectBreakableRanges(
  container: HTMLElement,
  containerTop: number
): BlockRange[] {
  const ranges: BlockRange[] = [];
  const children = Array.from(container.children).filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement && !el.classList.contains("no-print")
  );

  for (const child of children) {
    const rect = child.getBoundingClientRect();
    if (rect.height < 4) continue;

    // 标有 print-break-avoid 或高度适中的板块保持整体不拆分
    if (child.classList.contains("print-break-avoid") || rect.height <= 680) {
      ranges.push({
        top: rect.top - containerTop,
        bottom: rect.bottom - containerTop,
      });
      continue;
    }

    // 超高列表区块：尽量按其子元素边界记录可断行范围
    const subItems = Array.from(child.querySelectorAll(":scope > div > div")).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el.getBoundingClientRect().height >= 20
    );

    if (subItems.length >= 3) {
      for (const sub of subItems) {
        const subRect = sub.getBoundingClientRect();
        ranges.push({
          top: subRect.top - containerTop,
          bottom: subRect.bottom - containerTop,
        });
      }
    } else {
      ranges.push({
        top: rect.top - containerTop,
        bottom: rect.bottom - containerTop,
      });
    }
  }

  return ranges.sort((a, b) => a.top - b.top);
}

export function computeSmartSlices(
  totalHeight: number,
  pageMaxPx: number,
  blocks: BlockRange[],
  gapPaddingPx: number,
  minTailPx: number
): Array<{ start: number; end: number }> {
  if (totalHeight <= pageMaxPx) {
    return [{ start: 0, end: totalHeight }];
  }

  const slices: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  while (cursor < totalHeight) {
    const remaining = totalHeight - cursor;
    if (remaining <= pageMaxPx) {
      if (remaining > minTailPx || slices.length === 0) {
        slices.push({ start: cursor, end: totalHeight });
      }
      break;
    }

    const hardLimit = cursor + pageMaxPx;

    // 找出跨越 hardLimit 的第一个区块
    const crossingBlock = blocks.find(
      (b) => b.top < hardLimit && b.bottom > hardLimit
    );

    let nextCut = hardLimit;

    if (crossingBlock && crossingBlock.top > cursor + minTailPx * 2) {
      // 将整块顺延到下一页顶部，切点落在它上方的留白处
      nextCut = Math.max(cursor + 1, crossingBlock.top - gapPaddingPx);
    }

    slices.push({ start: cursor, end: nextCut });
    cursor = nextCut;
  }

  return slices;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("报告图像渲染失败"));
    img.src = src;
  });
}
