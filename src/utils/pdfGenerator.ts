import jsPDF from 'jspdf';

export interface ImageFile {
  id: string;
  file: File;
  preview: string;
  width?: number;
  height?: number;
}

export const generatePDF = async (images: ImageFile[], filename = 'images.pdf') => {
  if (images.length === 0) return;

  // 预处理所有图片数据和尺寸
  const processedImages = await Promise.all(
    images.map(async (image) => {
      const imgData = await readFileAsDataURL(image.file);
      const props = await getImageProperties(imgData);
      return {
        ...image,
        imgData,
        width: props.width,
        height: props.height,
        format: getImageFormat(image.file.type)
      };
    })
  );

  // 使用第一张图片的尺寸初始化 PDF，单位使用 px (像素)
  const firstImg = processedImages[0];
  const doc = new jsPDF({
    orientation: firstImg.width > firstImg.height ? 'l' : 'p',
    unit: 'px',
    format: [firstImg.width, firstImg.height],
    hotfixes: ["px_scaling"] // 修复一些高 DPI 屏幕下的尺寸问题
  });

  for (let i = 0; i < processedImages.length; i++) {
    const img = processedImages[i];
    
    // 第一页已经在初始化时创建好了，只需要添加后续页面
    // 注意：jsPDF 初始化时会自动创建第一页，如果我们重新 addPage，会导致第一页空白
    // 所以逻辑是：如果是第一页，直接画；如果是后续页，先 addPage 再画
    if (i > 0) {
      doc.addPage([img.width!, img.height!], img.width! > img.height! ? 'l' : 'p');
    } else {
      // 确保第一页尺寸正确（虽然初始化时设置了，但为了保险）
      // 实际上初始化已经决定了，但如果用户需要严格匹配，最好不做额外操作，除非尺寸不对
      // 这里我们直接绘制
    }

    // 在当前页绘制图片，填满整个页面
    try {
      doc.addImage(
        img.imgData,
        img.format,
        0,
        0,
        img.width!,
        img.height!
      );
    } catch (e) {
      console.error('Error adding image to PDF', e);
    }
  }

  doc.save(filename);
};

const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getImageProperties = (src: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = src;
  });
};

const getImageFormat = (mimeType: string): string => {
  const format = mimeType.split('/')[1].toUpperCase();
  if (format === 'PNG') return 'PNG';
  if (format === 'WEBP') return 'WEBP';
  return 'JPEG'; // Default fallback
};
