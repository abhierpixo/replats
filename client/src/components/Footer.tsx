import { Facebook, Twitter, Linkedin, FileText, Sparkles, Mail, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 border-t border-border/50 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2">
            <div className="flex items-center space-x-3 mb-6 group">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  Resume Review Pro
                </h2>
                <p className="text-sm text-muted-foreground">AI-Powered Analysis Platform</p>
              </div>
            </div>
            <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
              Transform your career with AI-powered resume analysis. Get detailed feedback, ATS optimization, 
              and professional insights to land your dream job faster.
            </p>
            <div className="flex space-x-4">
              {[
                { icon: <Facebook className="w-5 h-5" />, href: "#", color: "hover:text-blue-600" },
                { icon: <Twitter className="w-5 h-5" />, href: "#", color: "hover:text-sky-500" },
                { icon: <Linkedin className="w-5 h-5" />, href: "#", color: "hover:text-blue-700" },
                { icon: <Mail className="w-5 h-5" />, href: "#", color: "hover:text-green-600" }
              ].map((social, index) => (
                <a 
                  key={index}
                  href={social.href} 
                  className={`p-2 rounded-lg bg-white/50 dark:bg-slate-800/50 text-muted-foreground ${social.color} transition-all duration-300 hover:scale-110 hover:shadow-lg`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center">
                <Globe className="w-5 h-5 mr-2 text-primary" />
                Product
              </h3>
              <ul className="space-y-3">
                {['AI Analysis', 'ATS Optimization', 'Grammar Check', 'Career Scoring'].map((item, index) => (
                  <li key={index}>
                    <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-300 hover:translate-x-1 transform inline-block">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-primary" />
                Support
              </h3>
              <ul className="space-y-3">
                {['Help Center', 'Contact Us', 'Privacy Policy', 'Terms of Service'].map((item, index) => (
                  <li key={index}>
                    <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-300 hover:translate-x-1 transform inline-block">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border/50 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-muted-foreground text-sm">
              &copy; 2024 Resume Review Pro. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <span className="flex items-center">
                <Sparkles className="w-4 h-4 mr-1 text-primary" />
                Powered by AI
              </span>
              <span>Made with ❤️ for job seekers</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
