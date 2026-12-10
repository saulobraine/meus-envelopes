import { render, screen, fireEvent } from "@testing-library/react";
import { FloatingMenu } from "@/components/ui/floating-menu";

jest.mock("@/components/transactions/TransactionDialog", () => ({
  TransactionDialog: ({
    open,
    defaultType,
    onTransactionAdded,
  }: {
    open: boolean;
    defaultType: string;
    onTransactionAdded?: () => void;
  }) => (
    <div data-testid="transaction-dialog">
      <span data-testid="dialog-open">{String(open)}</span>
      <span data-testid="dialog-type">{defaultType}</span>
      {onTransactionAdded && (
        <button onClick={onTransactionAdded}>simulate-added</button>
      )}
    </div>
  ),
}));

describe("FloatingMenu", () => {
  it("abre dialog como income ao clicar no botao + (handleIncomeTransaction)", () => {
    render(<FloatingMenu />);
    expect(screen.getByTestId("dialog-open")).toHaveTextContent("false");

    // botoes sao icon-only (tooltip nao vira accessible name): [0]=entrada (+) [1]=saida (-)
    fireEvent.click(document.querySelectorAll("button")[0]);

    expect(screen.getByTestId("dialog-open")).toHaveTextContent("true");
    expect(screen.getByTestId("dialog-type")).toHaveTextContent("income");
  });

  it("abre dialog como expense (handleExpenseTransaction) e fecha via onTransactionAdded", () => {
    render(<FloatingMenu />);
    const buttons = document.querySelectorAll("button");
    // segundo botao e o de saida (Minus/destructive)
    fireEvent.click(buttons[1]);

    expect(screen.getByTestId("dialog-open")).toHaveTextContent("true");
    expect(screen.getByTestId("dialog-type")).toHaveTextContent("expense");

    fireEvent.click(screen.getByText("simulate-added"));
    expect(screen.getByTestId("dialog-open")).toHaveTextContent("false");
  });
});
