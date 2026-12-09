import * as Menu from "@radix-ui/react-dropdown-menu";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { useCopy, useLanguage } from "@/i18n/language";

const options = ["Value", "Return", "Name"] as const;
export type InvestmentSort = (typeof options)[number];

export function InvestmentSortMenu({
  sort,
  onChange,
}: {
  sort: InvestmentSort;
  onChange: (value: InvestmentSort) => void;
}) {
  const t = useCopy();
  const language = useLanguage();
  const dir = language === "ar" ? "rtl" : "ltr";
  return (
    <Menu.Root dir={dir} modal={false}>
      <Menu.Trigger asChild>
        <button className="fs-sort-trigger" type="button">
          {t("Sort by")} <strong>{t(sort)}</strong>
          <CaretDown size={16} aria-hidden="true" />
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content asChild align="end" sideOffset={4} collisionPadding={16}>
          <div className="fs-sort-menu" dir={dir} lang={language}>
            <Menu.RadioGroup
              value={sort}
              onValueChange={(value) => {
                const option = options.find((item) => item === value);
                if (option) onChange(option);
              }}
            >
              {options.map((option) => (
                <Menu.RadioItem className="fs-sort-option" key={option} value={option}>
                  {t(option)}
                  <Menu.ItemIndicator>
                    <Check size={18} aria-hidden="true" />
                  </Menu.ItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </div>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
