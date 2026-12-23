import { useRef, useState } from "react";
import { Camera, Loader2, Upload } from "lucide-react";
import { useScanForm } from "@modules/members/components/scan-form/use-scan-form";

const LABELS = {
  fullName: "Full Name",
  phone: "Contact Number",
  gender: "Gender",
  shift: "Shift",
  age: "Age",
  cnic: "CNIC",
  address: "Address",
  feesAfterDiscount: "Monthly Fee",
};

const hasTouchScreen = () => window.matchMedia("(pointer: coarse)").matches;

const buttonClass =
  "inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-60";

const ScanForm = ({ form }) => {
  const cameraRef = useRef(null);
  const uploadRef = useRef(null);
  const scannedKeys = useRef(new Set());
  const [missing, setMissing] = useState(null);
  const scan = useScanForm();

  const fillForm = (fields) => {
    Object.keys(LABELS).forEach((key) => {
      if (fields[key] != null) {
        form.setValue(key, fields[key], { shouldDirty: true });
        scannedKeys.current.add(key);
      } else if (scannedKeys.current.has(key)) {
        // Don't leave details from a previously scanned form behind
        form.setValue(key, "");
        scannedKeys.current.delete(key);
      }
    });
    if (fields.cnic) form.setValue("hasCnic", "yes");
    form.trigger();
    setMissing(Object.keys(LABELS).filter((key) => fields[key] == null));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same photo be picked again
    if (!file) return;
    setMissing(null);
    scan.mutate(file, { onSuccess: fillForm });
  };

  return (
    <div className="space-y-3 rounded-lg border border-dashed border-border bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">Fill from a paper form</p>
          <p className="text-xs text-muted-foreground">
            Add a clear photo of the form to fill in the details below.
          </p>
        </div>
        <div className="flex gap-2">
          {hasTouchScreen() && (
            <button
              type="button"
              disabled={scan.isPending}
              onClick={() => cameraRef.current.click()}
              className={buttonClass}
            >
              <Camera className="h-4 w-4" />
              Take Photo
            </button>
          )}
          <button
            type="button"
            disabled={scan.isPending}
            onClick={() => uploadRef.current.click()}
            className={buttonClass}
          >
            {scan.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {scan.isPending ? "Reading form..." : "Upload Photo"}
          </button>
        </div>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
      <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      {scan.isError && (
        <p role="alert" className="text-sm text-destructive">
          {scan.error?.response?.data?.message ?? scan.error?.message}
        </p>
      )}
      {missing && (
        <div role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-800">
          <p>
            Please check every detail against the paper form before saving,
            especially the CNIC and contact number.
          </p>
          {missing.length > 0 && (
            <p className="mt-1 font-medium">
              Not found on the form: {missing.map((key) => LABELS[key]).join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ScanForm;
