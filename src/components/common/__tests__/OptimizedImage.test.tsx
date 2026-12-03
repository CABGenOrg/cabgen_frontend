import "@testing-library/jest-dom";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import OptimizedImage from "../OptimizedImage";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill,
    priority,
    placeholder,
    blurDataURL,
    sizes,
    quality,
    className,
    width,
    height,
    loading,
  }: Record<string, unknown>) => (
    // eslint-disable-next-line @next/next/no-img-element -- plain img is the mock target
    <img
      src={src as string}
      alt={alt as string}
      className={className as string}
      data-testid="image"
      data-fill={fill ? "true" : "false"}
      data-priority={priority ? "true" : "false"}
      data-placeholder={placeholder as string}
      data-blur={blurDataURL ? "true" : "false"}
      data-sizes={sizes as string}
      data-quality={String(quality)}
      data-loading={(loading as string) ?? "auto"}
      width={fill ? undefined : (width as number)}
      height={fill ? undefined : (height as number)}
    />
  ),
}));

const getImage = () => screen.getByTestId("image") as HTMLImageElement;

describe("OptimizedImage - Rendering", () => {
  it("renders with src and alt", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" />);
    const img = getImage();
    expect(img.getAttribute("src")).toBe("/photo.png");
    expect(img.getAttribute("alt")).toBe("Photo");
  });

  it("applies default width and height when not fill", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" />);
    const img = getImage();
    expect(img.getAttribute("width")).toBe("1000");
    expect(img.getAttribute("height")).toBe("1000");
    expect(img.dataset.fill).toBe("false");
  });

  it("omits width and height when fill", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" fill />);
    const img = getImage();
    expect(img.dataset.fill).toBe("true");
    expect(img.getAttribute("width")).toBeNull();
    expect(img.getAttribute("height")).toBeNull();
  });

  it("uses provided width and height", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" width={200} height={150} />);
    const img = getImage();
    expect(img.getAttribute("width")).toBe("200");
    expect(img.getAttribute("height")).toBe("150");
  });
});

describe("OptimizedImage - Defaults", () => {
  it("defaults sizes to 100vw and quality to 75", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" />);
    const img = getImage();
    expect(img.dataset.sizes).toBe("100vw");
    expect(img.dataset.quality).toBe("75");
    expect(img.dataset.placeholder).toBe("empty");
  });

  it("uses provided sizes, quality and loading", () => {
    render(
      <OptimizedImage
        src="/photo.png"
        alt="Photo"
        sizes="50vw"
        quality={90}
        loading="lazy"
      />,
    );
    const img = getImage();
    expect(img.dataset.sizes).toBe("50vw");
    expect(img.dataset.quality).toBe("90");
    expect(img.dataset.loading).toBe("lazy");
  });

  it("marks priority image", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" priority />);
    expect(getImage().dataset.priority).toBe("true");
  });
});

describe("OptimizedImage - Classes", () => {
  it("applies objectFit class", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" objectFit="cover" />);
    expect(getImage().className).toContain("object-cover");
  });

  it("keeps max-width constraint without fill", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" />);
    expect(getImage().className).toContain("max-w-full");
  });

  it("drops max-width constraint with fill", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" fill />);
    expect(getImage().className).not.toContain("max-w-full");
  });

  it("merges custom className", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" className="my-class" />);
    expect(getImage().className).toContain("my-class");
  });
});

describe("OptimizedImage - Blur placeholder", () => {
  it("uses blur placeholder when blurDataURL provided", () => {
    render(
      <OptimizedImage
        src="/photo.png"
        alt="Photo"
        blurDataURL="data:image/png;base64,x"
      />,
    );
    expect(getImage().dataset.placeholder).toBe("blur");
    expect(getImage().dataset.blur).toBe("true");
  });

  it("uses explicit placeholder prop when no blurDataURL", () => {
    render(<OptimizedImage src="/photo.png" alt="Photo" placeholder="empty" />);
    expect(getImage().dataset.placeholder).toBe("empty");
  });
});
