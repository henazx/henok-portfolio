"use client";

import { useEditor } from "@/components/editor/ContentProvider";
import { FooterView } from "./FooterView";

/** Editor-aware footer for routes that use the site content provider. */
export function Footer() {
  const { content } = useEditor();
  return (
    <FooterView
      profile={content.profile}
      navigation={content.site.navigation}
    />
  );
}
