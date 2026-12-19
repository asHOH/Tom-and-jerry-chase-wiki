// oxlint-disable jsx-a11y/alt-text
import { forwardRef, ImgHTMLAttributes } from 'react';
import NextImage, { ImageProps } from 'next/image';

import { optimizedImageBase } from '@/lib/optimizedImageBase';
import { env } from '@/env';

type LocalImageProps = ImageProps & { portraitThumbnail?: boolean };

const Image =
  env.NEXT_PUBLIC_DISABLE_IMAGE_OPTIMIZATION !== '1' && process.env.NODE_ENV !== 'development'
    ? forwardRef<HTMLImageElement, LocalImageProps>(function Image(props, ref) {
        const { src, portraitThumbnail, ...rest } = props;

        // If src is not a string (e.g. imported image object) or is external, use default NextImage
        if (typeof src !== 'string' || src.startsWith('http') || src.startsWith('//')) {
          return <NextImage ref={ref} src={src} {...rest} />;
        }

        // For local images, use picture tag with AVIF/WebP sources
        // We assume the build script has generated .avif and .webp versions
        // Next would preload the fallback URL as well as the browser's selected source.
        const { preload, priority, ...fallback } = rest;
        const srcWithoutExt = optimizedImageBase(src, portraitThumbnail);

        return (
          <picture>
            <source srcSet={`${srcWithoutExt}.avif`} type='image/avif' />
            <source srcSet={`${srcWithoutExt}.webp`} type='image/webp' />
            <NextImage
              ref={ref}
              src={src}
              unoptimized
              {...fallback}
              {...(preload || priority ? { loading: 'eager' as const } : {})}
            />
          </picture>
        );
      })
    : forwardRef<HTMLImageElement, LocalImageProps>(function Image(props, ref) {
        const { portraitThumbnail: _thumbnail, ...rest } = props;
        return <NextImage ref={ref} unoptimized {...rest} />;
      });

export const Img =
  env.NEXT_PUBLIC_DISABLE_IMAGE_OPTIMIZATION !== '1' && process.env.NODE_ENV !== 'development'
    ? forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(function Img(props, ref) {
        const { src, ...rest } = props;

        // If src is not a string (e.g. imported image object) or is external, use default NextImage
        if (typeof src !== 'string' || src.startsWith('http') || src.startsWith('//')) {
          // oxlint-disable-next-line next/no-img-element
          return <img ref={ref} src={src} {...rest} />;
        }

        // For local images, use picture tag with AVIF/WebP sources
        // We assume the build script has generated .avif and .webp versions
        const lastDotIndex = src.lastIndexOf('.');
        const srcWithoutExt = lastDotIndex !== -1 ? src.substring(0, lastDotIndex) : src;

        return (
          <picture>
            <source srcSet={`${srcWithoutExt}.avif`} type='image/avif' />
            <source srcSet={`${srcWithoutExt}.webp`} type='image/webp' />
            <img ref={ref} src={src} {...rest} />
          </picture>
        );
      })
    : forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(function Img(props, ref) {
        // oxlint-disable-next-line next/no-img-element
        return <img ref={ref} src={props.src} {...props} />;
      });

export default Image;
