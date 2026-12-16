import { useTranslation } from "react-i18next";

export function UiCopy({ children }: { children: string }) {
  const { t } = useTranslation("copy");
  return <>{t(children, { defaultValue: children, keySeparator: false, nsSeparator: false })}</>;
}
