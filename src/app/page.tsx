"use client";

import { useState } from "react";
import { Upload, FileText, Languages, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("Spanish");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", language);

    try {
      const res = await fetch("/api/process", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to process PDF");
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-2xl shadow-lg mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Agentic PDF Processor
          </h1>
          <p className="text-lg text-slate-600">
            Parse, Translate, and Summarize documents with AI
          </p>
        </header>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* File Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Upload PDF</label>
              <div className="relative border-2 border-dashed border-gray-200 rounded-xl hover:border-blue-400 transition-colors p-8 text-center bg-gray-50 hover:bg-blue-50/50">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-blue-100/50 text-blue-600 rounded-full">
                    <Upload className="w-6 h-6" />
                  </div>
                  {file ? (
                    <div className="flex items-center gap-2 text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full">
                      <FileText className="w-4 h-4" />
                      {file.name}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="font-medium text-slate-700">Click or drag PDF here</p>
                      <p className="text-sm text-slate-500">Maximum file size 10MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Language Select */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Target Language</label>
              <div className="relative">
                <Languages className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none"
                >
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Italian">Italian</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Chinese">Chinese (Simplified)</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Korean">Korean</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!file || isProcessing}
              className={`w-full py-4 px-6 rounded-xl font-bold text-white shadow-lg shadow-blue-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] ${!file || isProcessing
                  ? "bg-slate-300 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                }`}
            >
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing PDF...
                </span>
              ) : (
                "Start Processing"
              )}
            </button>
          </form>

          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 border border-red-100 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Results */}
        {result && (
          <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Key Info */}
            <div className="md:col-span-2 bg-gradient-to-br from-indigo-50 to-blue-50 border border-blue-100 p-6 rounded-2xl flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg shadow-sm text-green-600">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 font-medium">Status</p>
                  <p className="font-bold text-slate-800">Processing Complete</p>
                </div>
              </div>
              <div className="h-8 w-[1px] bg-blue-200 hidden md:block"></div>
              <div>
                <p className="text-sm text-slate-500 font-medium">Target Language</p>
                <p className="font-bold text-slate-800">{result.targetLanguage || language}</p>
              </div>
            </div>

            {/* Summary Card */}
            <div className="md:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <h2 className="font-bold text-slate-800">Executive Summary</h2>
              </div>
              <div className="p-6 prose prose-slate max-w-none">
                <p className="leading-relaxed text-slate-700">{result.summary}</p>
              </div>
            </div>

            {/* Translation */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden h-96 flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2 sticky top-0">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <h2 className="font-bold text-slate-800">Translated Text</h2>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                <p className="whitespace-pre-wrap text-slate-600 leading-relaxed text-sm">
                  {result.translatedText}
                </p>
              </div>
            </div>

            {/* Original */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden h-96 flex flex-col opacity-75">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2 sticky top-0">
                <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                <h2 className="font-bold text-slate-800">Original Text</h2>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                <p className="whitespace-pre-wrap text-slate-500 leading-relaxed text-sm font-mono text-xs">
                  {result.extractedText}
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}
