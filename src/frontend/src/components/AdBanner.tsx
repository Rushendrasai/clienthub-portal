interface AdBannerProps {
  imageUrl: string;
  linkUrl: string;
  width?: number;
  height?: number;
  alt?: string;
}

export function AdBanner({
  imageUrl,
  linkUrl,
  width = 960,
  height = 200,
  alt = "Advertisement",
}: AdBannerProps) {
  return (
    <div className="w-full flex justify-center py-3 px-4">
      <a
        href={linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
        style={{ maxWidth: `${width}px`, width: "100%" }}
        data-ocid="ad_banner.link"
      >
        <img
          src={imageUrl}
          alt={alt}
          width={width}
          height={height}
          className="w-full rounded-xl object-cover"
          style={{ maxHeight: `${height}px` }}
          loading="lazy"
        />
      </a>
    </div>
  );
}
