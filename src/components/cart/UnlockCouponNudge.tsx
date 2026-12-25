import { RiDiscountPercentFill } from "react-icons/ri";
import { FiPlus, FiChevronDown } from "react-icons/fi";
import { t } from "@/utils/translation";

interface UnlockCouponNudgeProps {
  code?: string;
  /** What the user must do to unlock. */
  message?: string;
  /** e.g. "Get 10% off" */
  benefit?: string;
  /** Renders "Shop more". */
  onAction?: () => void;
  /** Renders the "View all coupons" footer. */
  onViewAll?: () => void;
  className?: string;
  /** false = no outer border/tint, for nesting inside a caller's own card. */
  bordered?: boolean;
}

// Coupon unlock nudge + "View all coupons" footer.
const UnlockCouponNudge = ({
  code,
  message,
  benefit,
  onAction,
  onViewAll,
  className = "",
  bordered = true,
}: UnlockCouponNudgeProps) => {
  const hasNudge = Boolean(message || code);
  if (!hasNudge && !onViewAll) return null;

  return (
    <div
      className={`${bordered ? "overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--primary-color)_15%,transparent)]" : ""} ${className}`}
      style={
        bordered
          ? {
              // Fades to --category-card-bg (not #fff) for dark mode.
              backgroundImage:
                "linear-gradient(to bottom, color-mix(in srgb, var(--primary-color) 6%, var(--category-card-bg)), var(--category-card-bg))",
            }
          : // Caller's card already paints the tint.
            undefined
      }
    >
      {hasNudge && (
        // Stacks on narrow cards: side by side, the message wrapped one word
        // per line between the icon and the button.
        <div className="flex flex-col gap-2.5 px-4 py-3.5 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-grow items-center gap-2.5">
          <span className="flex shrink-0 items-center justify-center primaryColor">
            <RiDiscountPercentFill size={24} />
          </span>

          <div className="min-w-0 flex-grow">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {code && (
                <span className="text-sm font-extrabold uppercase tracking-wide textColor">
                  {code}
                </span>
              )}
              {benefit && (
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  {benefit}
                </span>
              )}
            </div>

            {message && (
              <p className="mt-1 text-[13px] leading-snug SecondaryTextColor">
                {message}
              </p>
            )}
          </div>
          </div>

          {onAction && (
            <button
              type="button"
              onClick={onAction}
              className="flex w-full shrink-0 items-center justify-center gap-1 rounded-lg md:ms-auto md:w-auto border border-[color-mix(in_srgb,var(--primary-color)_25%,transparent)] bg-[var(--category-card-bg)] px-3 py-1.5 text-[13px] font-semibold textColor shadow-sm transition hover:primaryBackColor hover:text-white hover:border-transparent active:scale-95"
            >
              <FiPlus size={14} />
              {t("shop_more") || "Shop more"}
            </button>
          )}
        </div>
      )}

      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className={`flex w-full items-center justify-between px-4 py-3 text-sm font-semibold textColor ${
            hasNudge
              ? "border-t border-[color-mix(in_srgb,var(--primary-color)_15%,transparent)]"
              : ""
          }`}
        >
          {t("view_all_coupons") || "View all coupons"}
          <FiChevronDown size={18} className="SecondaryTextColor" />
        </button>
      )}
    </div>
  );
};

export default UnlockCouponNudge;
