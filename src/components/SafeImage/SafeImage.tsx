import React, { useEffect, useState } from 'react';

export const DEFAULT_FALLBACK_IMAGE = '/images/fallback-specimen.svg';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

/**
 * Image component with automatic fallback to a local specimen asset
 * when the primary URL is missing or fails to load.
 */
export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  alt = '',
  onError,
  ...rest
}) => {
  const [currentSrc, setCurrentSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
    onError?.(e);
  };

  return <img src={currentSrc} alt={alt} onError={handleError} {...rest} />;
};

export default SafeImage;
