import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
export const metadata={title:"Kheti — Smart Farming",description:"Smart Farming. Better Harvest. Stronger Future."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="hi"><body className="bg-mist text-forest"><I18nProvider><main className="mx-auto min-h-screen max-w-xl px-4 py-6">{children}</main></I18nProvider></body></html>}
