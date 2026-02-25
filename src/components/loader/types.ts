interface LoaderProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  className?: string;
}

type Size = 'small' | 'medium' | 'large';
type Color = string;

export { LoaderProps, Size, Color };
