import "./global.css";
import { Roboto_Mono } from "next/font/google";
// import ClerkProviderWrapper from "@/components/ClerkProviderWrapper";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MainWrapper from "@/components/MainWrapper";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "sonner";

const roboto_mono = Roboto_Mono({ subsets: ["latin"] });

export const metadata = {
  title: "梁小波 | 全栈开发工程师",
  description:
    "我是梁小波，一名全栈开发工程师，现居昆明。关注后端架构与前端体验，喜欢把复杂系统做得简单可靠。",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="scrollbar-thin scrollbar-thumb-muted-foreground scrollbar-track-muted"
    >
      {/* <ClerkProviderWrapper> */}
        <body className={`${roboto_mono.className} bg-bg-image `}>
          <div className="flex flex-col items-center px-4 pt-10 mx-auto max-w-4xl lg:max-w-5xl sm:px-12 md:px-20 lg:px-12 xl:max-w-7xl min-h-svh">
            <Header />
            <MainWrapper>{children}</MainWrapper>
            <Footer />
          </div>
          <Analytics />
          <SpeedInsights />
          <Toaster />
        </body>
      {/* </ClerkProviderWrapper> */}
    </html>
  );
}
