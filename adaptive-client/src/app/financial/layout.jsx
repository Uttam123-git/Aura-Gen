import {
  FinancialFormProvider
} from "../../financial/FinancialFormProvider";

export default function FinancialLayout({ children }) {
  return (
    <FinancialFormProvider>
      {children}
    </FinancialFormProvider>
  );
}
