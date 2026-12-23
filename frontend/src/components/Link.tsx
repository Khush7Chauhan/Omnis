"use client";

import NextLink from "next/link";
import { forwardRef } from "react";

export type LinkProps = React.ComponentPropsWithoutRef<typeof NextLink>;

const Link = forwardRef<HTMLAnchorElement, LinkProps>((props, ref) => (
  <NextLink ref={ref} {...props} />
));

Link.displayName = "Link";

export default Link;
