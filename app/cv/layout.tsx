import type { ReactNode } from "react";

import { LocalizedMetadataView } from "@/components/i18n/LocalizedMetadataView";
import { FooterView } from "@/components/layout/FooterView";
import { NavbarView } from "@/components/layout/NavbarView";
import { profile } from "@/data/profile";
import { navigation } from "@/data/site";

/**
 * The CV route does not render editable homepage sections. It receives only the
 * profile and navigation it needs, so the full content JSON never reaches its
 * client bundle.
 */
export default function CvLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <LocalizedMetadataView profileName={profile.name} />
      <NavbarView profile={profile} navigation={navigation} />
      <main id="main">{children}</main>
      <FooterView profile={profile} navigation={navigation} />
    </>
  );
}
