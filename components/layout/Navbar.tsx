"use client";

import { useEditor } from "@/components/editor/ContentProvider";
import { NavbarView } from "./NavbarView";

/** Editor-aware navbar for routes that use the site content provider. */
export function Navbar() {
  const { content } = useEditor();
  return (
    <NavbarView
      profile={content.profile}
      navigation={content.site.navigation}
    />
  );
}
