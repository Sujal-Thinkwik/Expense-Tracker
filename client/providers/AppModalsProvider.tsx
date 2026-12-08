"use client";

import { ModalsProvider, modals } from "@mantine/modals";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Closes every open modal whenever the page changes. */
const CloseModalsOnNavigate = () => {
  const pathname = usePathname();
  useEffect(() => {
    modals.closeAll();
  }, [pathname]);
  return null;
};

/** Default look for every modal opened through common/AppModal. */
const AppModalsProvider = ({ children }: { children: React.ReactNode }) => (
  <ModalsProvider
    modalProps={{
      centered: true,
      radius: "lg",
      overlayProps: { backgroundOpacity: 0.45, blur: 2 },
    }}
  >
    <CloseModalsOnNavigate />
    {children}
  </ModalsProvider>
);

export default AppModalsProvider;
