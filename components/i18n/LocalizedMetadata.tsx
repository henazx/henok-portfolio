"use client";

import { useEditor } from "@/components/editor/ContentProvider";
import { LocalizedMetadataView } from "./LocalizedMetadataView";

/** Full editor-aware metadata sync for routes with editable projects. */
export function LocalizedMetadata() {
  const { content } = useEditor();
  return (
    <LocalizedMetadataView
      profileName={content.profile.name}
      projects={content.projects}
    />
  );
}
