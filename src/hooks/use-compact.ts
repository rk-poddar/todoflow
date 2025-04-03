import { useAppearanceStore } from '@/store/appearanceStore';

export function useCompact() {
  const { compactMode } = useAppearanceStore();

  const getCompactStyles = () => {
    if (!compactMode) return {};

    return {
      // Padding adjustments - ultra compact spacing
      padding: {
        'p-1': 'p-0.25',   // Ultra tight spacing
        'p-2': 'p-0.5',    // Minimal padding
        'p-3': 'p-1',      // Very compact
        'p-4': 'p-1.5',    // Reduced significantly
        'p-6': 'p-2',      // Maximum compression
        'p-8': 'p-3',      // Ultra compact for large spaces
        'px-1': 'px-0.25',
        'px-2': 'px-0.5',
        'px-3': 'px-1',
        'px-4': 'px-1.5',
        'px-6': 'px-2',
        'px-8': 'px-3',
        'py-1': 'py-0.25',
        'py-2': 'py-0.5',
        'py-3': 'py-1',
        'py-4': 'py-1.5',
        'py-6': 'py-2',
        'py-8': 'py-3',
      },
      // Margin adjustments - minimal separation
      margin: {
        'm-1': 'm-0.25',
        'm-2': 'm-0.5',
        'm-3': 'm-1',
        'm-4': 'm-1.5',
        'm-6': 'm-2',
        'm-8': 'm-3',
        'mt-1': 'mt-0.25',
        'mt-2': 'mt-0.5',
        'mt-3': 'mt-1',
        'mt-4': 'mt-1.5',
        'mt-6': 'mt-2',
        'mt-8': 'mt-3',
        'mb-1': 'mb-0.25',
        'mb-2': 'mb-0.5',
        'mb-3': 'mb-1',
        'mb-4': 'mb-1.5',
        'mb-6': 'mb-2',
        'mb-8': 'mb-3',
        'ml-1': 'ml-0.25',
        'ml-2': 'ml-0.5',
        'ml-3': 'ml-1',
        'ml-4': 'ml-1.5',
        'ml-6': 'ml-2',
        'ml-8': 'ml-3',
        'mr-1': 'mr-0.25',
        'mr-2': 'mr-0.5',
        'mr-3': 'mr-1',
        'mr-4': 'mr-1.5',
        'mr-6': 'mr-2',
        'mr-8': 'mr-3',
        'my-1': 'my-0.25',
        'my-2': 'my-0.5',
        'my-3': 'my-1',
        'my-4': 'my-1.5',
        'my-6': 'my-2',
        'my-8': 'my-3',
        'mx-1': 'mx-0.25',
        'mx-2': 'mx-0.5',
        'mx-3': 'mx-1',
        'mx-4': 'mx-1.5',
        'mx-6': 'mx-2',
        'mx-8': 'mx-3',
      },
      // Gap adjustments - ultra minimal spacing
      gap: {
        'gap-1': 'gap-0.25',
        'gap-2': 'gap-0.5',
        'gap-3': 'gap-1',
        'gap-4': 'gap-1.5',
        'gap-6': 'gap-2',
        'gap-8': 'gap-3',
        'gap-x-1': 'gap-x-0.25',
        'gap-x-2': 'gap-x-0.5',
        'gap-x-3': 'gap-x-1',
        'gap-x-4': 'gap-x-1.5',
        'gap-x-6': 'gap-x-2',
        'gap-x-8': 'gap-x-3',
        'gap-y-1': 'gap-y-0.25',
        'gap-y-2': 'gap-y-0.5',
        'gap-y-3': 'gap-y-1',
        'gap-y-4': 'gap-y-1.5',
        'gap-y-6': 'gap-y-2',
        'gap-y-8': 'gap-y-3',
      },
      // Space adjustments - ultra minimal
      space: {
        'space-y-1': 'space-y-0.25',
        'space-y-2': 'space-y-0.5',
        'space-y-3': 'space-y-1',
        'space-y-4': 'space-y-1.5',
        'space-y-6': 'space-y-2',
        'space-y-8': 'space-y-3',
        'space-x-1': 'space-x-0.25',
        'space-x-2': 'space-x-0.5',
        'space-x-3': 'space-x-1',
        'space-x-4': 'space-x-1.5',
        'space-x-6': 'space-x-2',
        'space-x-8': 'space-x-3',
      },
      // Size adjustments - ultra compact elements
      size: {
        'h-6': 'h-3',
        'h-8': 'h-4',
        'h-10': 'h-5',
        'h-12': 'h-6',
        'h-14': 'h-7',
        'h-16': 'h-8',
        'w-6': 'w-3',
        'w-8': 'w-4',
        'w-10': 'w-5',
        'w-12': 'w-6',
        'w-14': 'w-7',
        'w-16': 'w-8',
        'min-h-6': 'min-h-3',
        'min-h-8': 'min-h-4',
        'min-h-10': 'min-h-5',
        'min-h-12': 'min-h-6',
        'min-h-14': 'min-h-7',
        'min-h-16': 'min-h-8',
        'min-w-6': 'min-w-3',
        'min-w-8': 'min-w-4',
        'min-w-10': 'min-w-5',
        'min-w-12': 'min-w-6',
        'min-w-14': 'min-w-7',
        'min-w-16': 'min-w-8',
      },
      // Font size adjustments - ultra compact text
      text: {
        'text-xs': 'text-[0.6875rem]',  // 11px - absolute minimum
        'text-sm': 'text-[0.75rem]',    // 12px
        'text-base': 'text-[0.8125rem]', // 13px
        'text-lg': 'text-[0.875rem]',   // 14px
        'text-xl': 'text-[0.9375rem]',  // 15px
        'text-2xl': 'text-base',        // 16px
        'text-3xl': 'text-lg',          // 18px
      },
      // Line height adjustments - ultra tight leading
      leading: {
        'leading-3': 'leading-[1]',      // No extra line height
        'leading-4': 'leading-[1.05]',   // Minimal
        'leading-5': 'leading-[1.1]',    // Very tight
        'leading-6': 'leading-[1.15]',   // Compact
        'leading-7': 'leading-[1.2]',    // Still readable
        'leading-8': 'leading-[1.25]',   // Maximum for body
        'leading-9': 'leading-[1.3]',
        'leading-10': 'leading-[1.35]',
      },
      // Border radius adjustments - ultra minimal curves
      rounded: {
        'rounded-none': 'rounded-none',
        'rounded-sm': 'rounded-[0.5px]',
        'rounded': 'rounded-[1px]',
        'rounded-md': 'rounded-[1.5px]',
        'rounded-lg': 'rounded-[2px]',
        'rounded-xl': 'rounded-[3px]',
        'rounded-2xl': 'rounded-[4px]',
      },
      // Icon size adjustments - ultra compact icons
      icon: {
        'h-3 w-3': 'h-1.5 w-1.5',
        'h-4 w-4': 'h-2 w-2',
        'h-5 w-5': 'h-2.5 w-2.5',
        'h-6 w-6': 'h-3 w-3',
        'h-8 w-8': 'h-4 w-4',
        'h-10 w-10': 'h-5 w-5',
      }
    };
  };

  const getCompactClass = (className: string) => {
    if (!compactMode) return className;

    const styles = getCompactStyles();
    let newClassName = className;

    // Replace each class with its compact version if it exists
    Object.entries(styles).forEach(([_, replacements]) => {
      Object.entries(replacements).forEach(([original, compact]) => {
        // Handle icon size classes separately (they come in pairs)
        if (original.includes('h-') && original.includes('w-')) {
          const [heightClass, widthClass] = original.split(' ');
          const [newHeight, newWidth] = compact.split(' ');
          newClassName = newClassName
            .replace(new RegExp(`\\b${heightClass}\\b`, 'g'), newHeight)
            .replace(new RegExp(`\\b${widthClass}\\b`, 'g'), newWidth);
        } else {
          newClassName = newClassName.replace(new RegExp(`\\b${original}\\b`, 'g'), compact);
        }
      });
    });

    return newClassName;
  };

  return {
    compactMode,
    getCompactClass,
  };
} 