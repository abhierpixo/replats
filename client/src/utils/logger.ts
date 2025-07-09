/**
 * Frontend logger utility for handling AI service errors
 * Provides user-friendly alerts and error reporting
 */

import { toast } from "@/hooks/use-toast";

export interface FrontendAIError {
  service: string;
  operation: string;
  error: Error | string;
  context?: {
    resumeId?: number;
    fileName?: string;
    fileType?: string;
  };
}

class FrontendLogger {
  /**
   * Show user-friendly error alerts when AI services fail
   */
  logAIError(aiError: FrontendAIError): void {
    const { service, operation, error, context } = aiError;
    
    // Log technical details to browser console for admin debugging
    console.error('[AI ERROR]', {
      service,
      operation,
      error: error instanceof Error ? error.message : error,
      context,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });

    // Show user-friendly toast notification
    const userMessage = this.getUserFriendlyMessage(service, operation);
    
    toast({
      variant: "destructive",
      title: "Analysis Temporarily Unavailable",
      description: userMessage,
      duration: 5000,
    });
  }

  /**
   * Show success notifications for completed AI operations
   */
  logAISuccess(service: string, operation: string, context?: { resumeId?: number }): void {
    console.log('[AI SUCCESS]', {
      service,
      operation,
      context,
      timestamp: new Date().toISOString()
    });

    // Show success toast for important operations
    if (operation === 'complete_analysis') {
      toast({
        title: "Analysis Complete!",
        description: "Your resume has been successfully analyzed.",
        duration: 3000,
      });
    }
  }

  /**
   * Handle network errors and API failures
   */
  logNetworkError(endpoint: string, status?: number, statusText?: string): void {
    console.error('[NETWORK ERROR]', {
      endpoint,
      status,
      statusText,
      timestamp: new Date().toISOString()
    });

    let message = "Unable to connect to our analysis service.";
    
    if (status === 503) {
      message = "Our analysis service is temporarily busy. Please try again in a moment.";
    } else if (status === 429) {
      message = "Too many requests. Please wait a moment before trying again.";
    } else if (status && status >= 500) {
      message = "Server error occurred. Please try again in a few minutes.";
    }

    toast({
      variant: "destructive",
      title: "Connection Error",
      description: message,
      duration: 4000,
    });
  }

  /**
   * Generate user-friendly error messages
   */
  private getUserFriendlyMessage(service: string, operation: string): string {
    const messages = {
      'upload': {
        'pdf': 'Having trouble reading your PDF. Please ensure it\'s not password protected.',
        'docx': 'Unable to process your Word document. Please try saving it in a newer format.',
        'default': 'File upload failed. Please check your file and try again.'
      },
      'analysis': {
        'grammar': 'Grammar checking is temporarily unavailable. Your analysis will continue.',
        'formatting': 'Formatting analysis is taking longer than expected. Please wait.',
        'ats': 'ATS optimization analysis is temporarily delayed.',
        'career': 'Career impact scoring is currently unavailable.',
        'complete': 'Analysis service is temporarily busy. Please try again in a moment.',
        'default': 'Analysis is temporarily unavailable. Please try again.'
      },
      'payment': {
        'default': 'Payment processing is temporarily unavailable. Please try again.'
      },
      'download': {
        'pdf': 'PDF generation failed. Please try downloading again.',
        'docx': 'Word document generation failed. Please try downloading again.',
        'default': 'Download failed. Please try again.'
      },
      'default': 'Service temporarily unavailable. Please try again in a few minutes.'
    };

    const serviceMessages = messages[service as keyof typeof messages];
    if (serviceMessages && typeof serviceMessages === 'object') {
      return serviceMessages[operation as keyof typeof serviceMessages] || serviceMessages['default'] || messages.default;
    }
    
    return messages.default;
  }

  /**
   * Handle file upload errors with specific messaging
   */
  logFileError(fileName: string, fileType: string, error: string): void {
    console.error('[FILE ERROR]', {
      fileName,
      fileType,
      error,
      timestamp: new Date().toISOString()
    });

    let message = `Unable to process ${fileName}.`;
    
    if (error.includes('size')) {
      message = 'File is too large. Please use a file smaller than 10MB.';
    } else if (error.includes('type') || error.includes('format')) {
      message = 'File format not supported. Please use PDF, Word, or text files.';
    } else if (error.includes('corrupted') || error.includes('damaged')) {
      message = 'File appears to be corrupted. Please try a different file.';
    }

    toast({
      variant: "destructive",
      title: "File Upload Error",
      description: message,
      duration: 4000,
    });
  }

  /**
   * Show loading state messages
   */
  showAnalysisProgress(step: string): void {
    console.log('[ANALYSIS PROGRESS]', { step, timestamp: new Date().toISOString() });
    
    const progressMessages = {
      'parsing': 'Reading your resume...',
      'grammar': 'Checking grammar and spelling...',
      'formatting': 'Analyzing formatting...',
      'ats': 'Optimizing for ATS systems...',
      'career': 'Evaluating career impact...',
      'recommendations': 'Generating recommendations...',
      'complete': 'Analysis complete!'
    };

    const message = progressMessages[step as keyof typeof progressMessages] || 'Processing...';
    
    // You can use this to update a progress indicator in your UI
    document.dispatchEvent(new CustomEvent('analysisProgress', { 
      detail: { step, message } 
    }));
  }
}

// Export singleton instance
export const frontendLogger = new FrontendLogger();

// Export helper functions
export function logAIError(service: string, operation: string, error: Error | string, context?: { resumeId?: number; fileName?: string; fileType?: string }): void {
  frontendLogger.logAIError({ service, operation, error, context });
}

export function logAISuccess(service: string, operation: string, context?: { resumeId?: number }): void {
  frontendLogger.logAISuccess(service, operation, context);
}

export function logNetworkError(endpoint: string, status?: number, statusText?: string): void {
  frontendLogger.logNetworkError(endpoint, status, statusText);
}

export function logFileError(fileName: string, fileType: string, error: string): void {
  frontendLogger.logFileError(fileName, fileType, error);
}

export function showAnalysisProgress(step: string): void {
  frontendLogger.showAnalysisProgress(step);
}