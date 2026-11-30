import type { ReactNode } from "react";

import { ContentProvider } from "@/components/editor/ContentProvider";
import { AuthGate } from "@/components/editor/AuthGate";
import { EditUnlock } from "@/components/editor/EditUnlock";
import { EditorMount } from "@/components/editor/EditorMount";
import { LocalizedMetadata } from "@/components/i18n/LocalizedMetadata";
import { BackToTop } from "@/components/layout/BackToTop";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <ContentProvider>
      <LocalizedMetadata />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <BackToTop />
      <EditUnlock />
      <AuthGate />
      <EditorMount />
    </ContentProvider>
  );
}
