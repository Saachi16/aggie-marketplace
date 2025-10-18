import React from "react";

type Props = {
  /**
   * Full Figma prototype share URL or file URL. If omitted, the placeholder
   * string will remind you to paste your Figma share link.
   */
  url?: string;
};

export function FigmaPreview({ url }: Props) {
  const embedUrl =
    url ||
    "https://www.figma.com/embed?embed_host=share&url=PASTE_YOUR_FIGMA_PROTOTYPE_URL_HERE";

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <iframe
        title="Figma Prototype Preview"
        src={embedUrl}
        style={{ width: "100%", height: "100%", border: 0 }}
        allowFullScreen
      />
    </div>
  );
}

export default FigmaPreview;
