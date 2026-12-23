import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const hasPayment = (amount, monthlyFee) => Number(monthlyFee) > 0 && Number(amount) > 0;

const schema = yup.object({
  fullName: yup
    .string()
    .required("Full name is required")
    .min(3, "Name is too short"),
  phone: yup
    .string()
    .required("Contact is required")
    .matches(/^\d{4}-\d{7}$/, "Format: 03xx-xxxxxxx"),
  gender: yup
    .string()
    .oneOf(["male", "female", "other"], "Gender is required")
    .required("Gender is required"),
  shift: yup
    .string()
    .oneOf(["morning", "evening", "ladies", "both"], "Shift is required")
    .required("Shift is required"),
  age: yup
    .number()
    .typeError("Age must be a number")
    .positive()
    .integer()
    .min(5, "Minimum age is 5")
    .required("Age is required"),
  hasCnic: yup.string().when("age", ([age], schema) => {
    if (Number(age) >= 18) {
      return schema.oneOf(["yes", "no"]).required("Please select CNIC status");
    }
    return schema.optional().nullable();
  }),
  cnic: yup.string().when(["age", "hasCnic"], ([age, hasCnic], schema) => {
    if (Number(age) >= 18 && hasCnic === "yes") {
      return schema
        .required("CNIC is required")
        .matches(/^\d{5}-\d{7}-\d$/, "Format: 12345-1234567-1");
    }
    return schema.optional().nullable();
  }),
  address: yup.string().optional(),
  feesAfterDiscount: yup
    .number()
    .typeError("Must be a number")
    .min(0)
    .required("Fees after discount are required"),
  // Left empty when the member has not paid yet
  paymentAmount: yup.mixed().when("feesAfterDiscount", ([monthlyFee], schema) =>
    Number(monthlyFee) > 0
      ? yup
          .number()
          .transform((value, original) => (original === "" ? undefined : value))
          .typeError("Amount must be a number")
          .min(1, "Amount must be at least 1. Leave it empty if nothing was paid")
          .max(Number(monthlyFee), "Amount cannot be greater than the monthly fee")
      : schema
  ),
  paymentMethod: yup
    .string()
    .oneOf(["cash", "online", "card"], "Select a payment method"),
  paidToday: yup.boolean(),
  paymentDate: yup
    .string()
    .when(
      ["paidToday", "paymentAmount", "feesAfterDiscount"],
      ([paidToday, amount, monthlyFee], schema) =>
        !paidToday && hasPayment(amount, monthlyFee)
          ? schema.required("Please select the payment date")
          : schema
    ),
  paymentNote: yup.string().trim(),
});

const defaultValues = {
  fullName: "",
  phone: "",
  gender: "",
  shift: "",
  age: "",
  hasCnic: "yes",
  cnic: "",
  address: "",
  admissionFees: "",
  fees: "",
  feesAfterDiscount: "",
  paymentAmount: "",
  paymentMethod: "cash",
  paidToday: true,
  paymentDate: "",
  paymentNote: "",
};

const useMemberForm = (editMember = null) => {
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues,
    mode: "onChange",
  });

  const age = form.watch("age");
  const hasCnicVal = form.watch("hasCnic");
  
  const showCnicGroup = Number(age) >= 18;
  const showCnicField = showCnicGroup && hasCnicVal === "yes";

  useEffect(() => {
    if (editMember) {
      form.reset({
        fullName: editMember.fullName,
        phone: editMember.phone,
        gender: editMember.gender || "",
        shift: editMember.shift || "",
        age: editMember.age,
        hasCnic: (editMember.cnic && editMember.cnic.length > 0) ? "yes" : "no",
        cnic: editMember.cnic ?? "",
        address: editMember.address ?? "",
        admissionFees: editMember.admissionFees ?? "",
        fees: editMember.fees,
        feesAfterDiscount: editMember.feesAfterDiscount,
      });
    } else {
      form.reset(defaultValues);
    }
  }, [editMember]);

  return { form, showCnicGroup, showCnicField };
};

export default useMemberForm;
