import { useEffect } from "react";

let lockCount = 0;
let savedStyles = null;

export const useModalScrollLock = (isOpen) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    if (lockCount === 0) {
      savedStyles = {
        htmlOverflow: document.documentElement.style.overflow,
        bodyOverflow: document.body.style.overflow,
        bodyOverscroll: document.body.style.overscrollBehavior,
      };
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.body.style.overscrollBehavior = "none";
    }
    lockCount += 1;

    return () => {
      lockCount = Math.max(lockCount - 1, 0);
      if (lockCount === 0 && savedStyles) {
        document.documentElement.style.overflow = savedStyles.htmlOverflow;
        document.body.style.overflow = savedStyles.bodyOverflow;
        document.body.style.overscrollBehavior = savedStyles.bodyOverscroll;
        savedStyles = null;
      }
    };
  }, [isOpen]);
};
