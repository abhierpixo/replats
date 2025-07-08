import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface UploadSectionProps {
  onUploadSuccess: (resumeId: number) => void;
}

export default function UploadSection({ onUploadSuccess }: UploadSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const { toast } = useToast();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|txt)$/i)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF, DOCX, or TXT file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus("Uploading file...");

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const formData = new FormData();
      formData.append('resume', file);

      const response = await apiRequest('POST', '/api/upload', formData);
      const result = await response.json();

      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadStatus("Upload complete!");

      toast({
        title: "Upload successful",
        description: `${file.name} has been uploaded and analysis started.`,
      });

      onUploadSuccess(result.resumeId);

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
        setUploadStatus("");
      }, 2000);
    }
  }, [onUploadSuccess, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    multiple: false,
    disabled: isUploading
  });

  return (
    <section id="upload-section" className="relative py-20 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-blue-900/20 dark:to-purple-900/20">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <Upload className="w-4 h-4 mr-2" />
            Easy Upload Process
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-in">
            Upload Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Resume
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-slide-up">
            Support for PDF, DOCX, and TXT formats. Get comprehensive AI analysis in under 30 seconds.
          </p>
        </div>

        <Card className="relative bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border-0 shadow-2xl shadow-blue-500/10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <CardContent className="p-8 md:p-12">
            <div
              {...getRootProps()}
              className={`
                relative border-2 border-dashed rounded-2xl p-12 md:p-16 text-center cursor-pointer transition-all duration-500 group
                ${isDragActive 
                  ? 'border-primary bg-primary/10 scale-105' 
                  : 'border-border/50 bg-gradient-to-br from-white/50 to-slate-50/50 dark:from-slate-800/50 dark:to-slate-700/50 hover:border-primary/50 hover:bg-primary/5 hover:scale-102'
                }
                ${isUploading ? 'pointer-events-none opacity-60' : ''}
              `}
            >
              <input {...getInputProps()} />
              
              {/* Upload icon with animation */}
              <div className="relative mx-auto w-20 h-20 mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-500"></div>
                <div className="relative w-full h-full bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                  <Upload className="w-10 h-10 text-primary group-hover:scale-110 transition-transform duration-300" />
                </div>
              </div>

              <h3 className="text-2xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-300">
                {isDragActive ? "Drop your resume here!" : "Drop your resume here"}
              </h3>
              <p className="text-muted-foreground mb-6 text-lg">or click to browse from your device</p>
              
              <Button 
                type="button"
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 text-lg font-semibold hover:from-blue-700 hover:to-purple-700 hover:scale-105 shadow-lg transition-all duration-300 group-hover:shadow-xl"
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin w-5 h-5 mr-2 border-2 border-white/30 border-t-white rounded-full"></div>
                    Uploading...
                  </>
                ) : (
                  "Choose File"
                )}
              </Button>
              
              {/* File type indicators */}
              <div className="flex justify-center items-center gap-6 mt-8">
                <div className="flex items-center text-sm text-muted-foreground">
                  <File className="w-4 h-4 mr-1 text-red-500" />
                  PDF
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <File className="w-4 h-4 mr-1 text-blue-500" />
                  DOCX
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <File className="w-4 h-4 mr-1 text-gray-500" />
                  TXT
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mt-4">Maximum file size: 10MB</p>
            </div>

            {/* Upload progress */}
            {isUploading && (
              <div className="mt-8 animate-fade-in">
                <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-foreground">{uploadStatus}</span>
                    <span className="text-sm text-primary font-bold">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="w-full h-2" />
                  <div className="flex items-center mt-3 text-sm text-muted-foreground">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                    AI analysis will begin automatically after upload
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Features below upload */}
        <div className="grid md:grid-cols-3 gap-6 mt-12 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          {[
            { icon: <CheckCircle className="w-5 h-5 text-green-500" />, text: "Secure & Private" },
            { icon: <CheckCircle className="w-5 h-5 text-blue-500" />, text: "Instant Analysis" },
            { icon: <CheckCircle className="w-5 h-5 text-purple-500" />, text: "Detailed Reports" }
          ].map((feature, index) => (
            <div key={index} className="flex items-center justify-center text-sm text-muted-foreground bg-white/30 dark:bg-slate-800/30 backdrop-blur-sm rounded-lg py-3 px-4">
              {feature.icon}
              <span className="ml-2">{feature.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
