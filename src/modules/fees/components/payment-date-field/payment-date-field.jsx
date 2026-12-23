import { Calendar } from "lucide-react";
import { Label } from "@components/ui/label";

const PaymentDateField = ({ id, value, registration, error }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>Payment Date</Label>
    <div className="relative">
      <div className="pointer-events-none flex h-10 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground">
        <span>{value ? value.split("-").reverse().join("/") : "dd/mm/yyyy"}</span>
        <Calendar className="h-4 w-4 opacity-50" />
      </div>
      <input
        id={id}
        type="date"
        max={new Date().toLocaleDateString("en-CA")} // local date as yyyy-mm-dd
        {...registration}
        onKeyDown={(e) => e.preventDefault()}
        onClick={(e) => {
          if (typeof e.target.showPicker === "function") {
            e.target.showPicker();
          }
        }}
        className="absolute inset-0 z-10 h-10 w-full cursor-pointer opacity-0"
      />
    </div>
    {error && <p className="text-xs font-medium text-destructive">{error.message}</p>}
  </div>
);

export default PaymentDateField;
