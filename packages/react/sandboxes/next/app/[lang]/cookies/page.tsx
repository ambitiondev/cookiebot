import { CookiesPage } from "../../../../shared/pages";

export const metadata = { title: "Cookies - Next.js sandbox" };

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function Page({ params }: PageProps) {
  return <CookiesPage language={(await params).lang} />;
}
