import { Controller } from "react-hook-form";
import { Checkbox } from "@components/ui/checkbox";
import { Label } from "@components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/ui/select";
import InputField from "@components/input-field/input-field";
import PaymentDateField from "@modules/fees/components/payment-date-field/payment-date-field";
import { cn } from "@lib/utils";

const STATUSES = [
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partially Paid" },
  { value: "unpaid", label: "Not Paid Yet" },
];

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online Transfer" },
  { value: "card", label: "Card" },
];

const SelectField = ({ name, label, placeholder, options, control, error }) => (
  <div className="space-y-2">
    <Label htmlFor={name}>{label}</Label>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Select items={options} value={field.value || null} onValueChange={field.onChange}>
          <SelectTrigger id={name} className={cn("w-full", error && "border-destructive")}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
    {error && <p className="text-xs text-destructive">{error.message}</p>}
  </div>
);

const FirstPaymentFields = ({ form }) => {
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const monthlyFee = Number(form.watch("feesAfterDiscount")) || 0;
  const status = form.watch("paymentStatus");
  const remaining = monthlyFee - Number(form.watch("paymentAmount"));
  const hasPayment = status === "paid" || status === "partial";

  return (
    <div className="space-y-4 rounded-lg border border-border p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">Fee Submission</p>
        <p className="text-xs text-muted-foreground">
          {monthlyFee > 0
            ? "The member's first fee payment. It will also appear in the Fees section."
            : "Enter the monthly fee above to record a payment. Members with a fee of 0 are free."}
        </p>
      </div>

      {monthlyFee > 0 && (
        <SelectField
          name="paymentStatus"
          label="Payment Status"
          placeholder="Select payment status"
          options={STATUSES}
          control={control}
          error={errors.paymentStatus}
        />
      )}

      {monthlyFee > 0 && hasPayment && (
        <>
          <div className="grid grid-cols-2 gap-4">
            {status === "paid" ? (
              <InputField
                id="paidInFull"
                label="Amount Paid (PKR)"
                value={monthlyFee}
                readOnly
                className="h-10 bg-muted"
              />
            ) : (
              <div className="space-y-1">
                <InputField
                  id="paymentAmount"
                  label="Amount Paid (PKR)"
                  type="number"
                  registration={register("paymentAmount")}
                  error={errors.paymentAmount}
                />
                {!errors.paymentAmount && remaining > 0 && remaining < monthlyFee && (
                  <p className="text-xs font-medium text-amber-600">
                    Remaining: PKR {remaining.toLocaleString()}
                  </p>
                )}
              </div>
            )}
            <SelectField
              name="paymentMethod"
              label="Payment Method"
              placeholder="Select method"
              options={METHODS}
              control={control}
              error={errors.paymentMethod}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Controller
              name="paidToday"
              control={control}
              render={({ field }) => (
                <Checkbox id="paidToday" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label htmlFor="paidToday">Paid Today</Label>
          </div>

          {!form.watch("paidToday") && (
            <PaymentDateField
              id="paymentDate"
              value={form.watch("paymentDate")}
              registration={register("paymentDate")}
              error={errors.paymentDate}
            />
          )}

          <InputField
            id="paymentNote"
            label="Note (optional)"
            placeholder="e.g. Paid in advance"
            registration={register("paymentNote")}
          />
        </>
      )}
    </div>
  );
};

export default FirstPaymentFields;
