import { DeclarationPage } from "../../../../shared/methods";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export default async function Page({ params }: PageProps) {
  return <DeclarationPage culture={process.env.TEST_CULTURE ?? (await params).lang} />;
}
