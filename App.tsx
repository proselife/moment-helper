import React, { useState, useCallback, useRef } from "react";
import { AppMode, ToneType, ImageFile, MomentResponse } from "./types.ts";
import {
  generateCaptionsFromImages,
  optimizeTextDraft,
} from "./services/geminiService.ts";
import { ResultCard } from "./components/ResultCard.tsx";

const MAX_IMAGES = 4;

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.IMAGE_TO_TEXT);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [textDraft, setTextDraft] = useState("");
  const [selectedTone, setSelectedTone] = useState<ToneType>(
    ToneType.REALISTIC
  ); // Updated default
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MomentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [extraContext, setExtraContext] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to convert file to Base64 (minus header)
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data:image/xxx;base64, prefix
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Fix: Explicitly type the array from FileList to prevent 'unknown' inference
      const newFiles: File[] = Array.from(e.target.files);
      if (images.length + newFiles.length > MAX_IMAGES) {
        alert(`最多只能上传 ${MAX_IMAGES} 张图片`);
        return;
      }

      const newImageFiles: ImageFile[] = newFiles.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        previewUrl: URL.createObjectURL(file),
        base64: "", // Will be filled before sending
      }));

      setImages((prev) => [...prev, ...newImageFiles]);
      setResult(null);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      if (mode === AppMode.IMAGE_TO_TEXT) {
        if (images.length === 0) {
          throw new Error("请至少上传一张图片");
        }

        // Process images to base64
        const processedImages = await Promise.all(
          images.map(async (img) => {
            const b64 = await fileToBase64(img.file);
            return b64;
          })
        );

        const data = await generateCaptionsFromImages(
          processedImages,
          selectedTone,
          extraContext
        );
        setResult(data);
      } else {
        if (!textDraft.trim()) {
          throw new Error("请输入您的文案草稿");
        }
        const data = await optimizeTextDraft(textDraft, selectedTone);
        setResult(data);
      }
    } catch (err: any) {
      setError(err.message || "生成失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setImages([]);
    setTextDraft("");
    setResult(null);
    setExtraContext("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden relative">
      {/* Header */}
      <header className="bg-white px-6 py-5 shadow-sm z-10 sticky top-0">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
            <span className="text-2xl">🍃</span> 朋友圈文案大师
          </h1>
          <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            Beta
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {/* Mode Switcher */}
        <div className="flex bg-gray-200 p-1 rounded-xl mb-6">
          <button
            onClick={() => {
              setMode(AppMode.IMAGE_TO_TEXT);
              setResult(null);
            }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
              mode === AppMode.IMAGE_TO_TEXT
                ? "bg-white text-green-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            看图写文案
          </button>
          <button
            onClick={() => {
              setMode(AppMode.TEXT_OPTIMIZATION);
              setResult(null);
            }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
              mode === AppMode.TEXT_OPTIMIZATION
                ? "bg-white text-green-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            文案润色
          </button>
        </div>

        {/* Content Area */}
        <div className="space-y-6 animate-fade-in">
          {/* Image Upload Section */}
          {mode === AppMode.IMAGE_TO_TEXT && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                上传照片 ({images.length}/{MAX_IMAGES})
              </label>

              <div className="grid grid-cols-3 gap-2">
                {images.map((img) => (
                  <div
                    key={img.id}
                    className="aspect-square relative rounded-lg overflow-hidden border border-gray-200 group"
                  >
                    <img
                      src={img.previewUrl}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(img.id)}
                      className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ))}

                {images.length < MAX_IMAGES && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-green-500 hover:text-green-500 transition-colors bg-white"
                  >
                    <svg
                      className="w-8 h-8 mb-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    <span className="text-xs">添加图片</span>
                  </button>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
              />

              {/* Optional Context for Images */}
              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  补充背景 (可选)
                </label>
                <input
                  type="text"
                  value={extraContext}
                  onChange={(e) => setExtraContext(e.target.value)}
                  placeholder="例如：在三亚旅游、好久不见的老友聚餐..."
                  className="w-full p-3 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* Text Input Section */}
          {mode === AppMode.TEXT_OPTIMIZATION && (
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                原始文案
              </label>
              <textarea
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder="在这里写下你想说的话，哪怕是流水账也没关系..."
                className="w-full h-32 p-3 bg-white border border-gray-200 rounded-lg text-sm resize-none focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          )}

          {/* Tone Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700">
              选择风格
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.values(ToneType).map((tone) => (
                <button
                  key={tone}
                  onClick={() => setSelectedTone(tone)}
                  className={`px-4 py-2 text-xs font-medium rounded-full border transition-all ${
                    selectedTone === tone
                      ? "bg-green-600 text-white border-green-600 shadow-md transform scale-105"
                      : "bg-white text-gray-600 border-gray-200 hover:border-green-400"
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex justify-center items-center gap-2 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-green-200"
            }`}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>AI 正在思考中...</span>
              </>
            ) : (
              <>
                <span>✨ 生成神仙文案</span>
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {error}
            </div>
          )}

          {/* Results Area */}
          {result && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">生成结果</h3>
                <button
                  onClick={clearAll}
                  className="text-xs text-gray-400 underline"
                >
                  清空重新开始
                </button>
              </div>
              <div className="space-y-4">
                {result.options.map((option, idx) => (
                  <ResultCard key={idx} option={option} index={idx} />
                ))}
              </div>
              <div className="mt-6 text-center text-xs text-gray-400 pb-4">
                AI 生成内容仅供参考
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
