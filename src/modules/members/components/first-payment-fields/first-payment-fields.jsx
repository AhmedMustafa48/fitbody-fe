import { useEffect, useState } from "react";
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

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online Transfer" },
  { value: "card", label: "Card" },
];

// Same fields as the Collect Fee form on the Fees page
const FirstPaymentFields = ({ form }) => {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;
  const monthlyFee = Number(form.watch("feesAfterDiscount")) || 0;
  const [amountEdited, setAmountEdited] = useState(false);

  // Suggest the full monthly fee until another amount is typed
  useEffect(() => {
    if (!amountEdited) {
      setValue("paymentAmount", monthlyFee || "", { shouldValidate: true });
    }
  }, [monthlyFee, amountEdited, setValue]);

  return (
    <div className="space-y-4 rounded-lg border border-border p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">Fee Submission</p>
        <p className="text-xs text-muted-foreground">
          {monthlyFee > 0
            ? "Saved with the member and shown on the Fees page. Leave the amount empty if nothing was paid."
            : "Enter the monthly fee above to add the fee details."}
        </p>
      </div>

      {monthlyFee > 0 && (
        <>
          <InputField
            id="paymentAmount"
            label="Amount (PKR)"
            type="number"
            registration={register("paymentAmount", {
              onChange: () => setAmountEdited(true),
            })}
            error={errors.paymentAmount}
          />

          <div className="space-y-1.5">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Controller
              name="paymentMethod"
              control={control}
              render={({ field }) => (
                <Select items={METHODS} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="paymentMethod">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {METHODS.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <InputField
            id="paymentNote"
            label="Note (optional)"
            placeholder="e.g. Paid in advance"
            registration={register("paymentNote")}
          />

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
        </>
      )}
    </div>
  );
};

export default FirstPaymentFields;
