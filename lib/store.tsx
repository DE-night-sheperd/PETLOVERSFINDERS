"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type {
  DogListing,
  AdoptionApplication,
  EscrowTransaction,
  VetVoucher,
  VetClearance,
  UserProfile,
  ToastMessage,
  ApplicationStatus,
  Donation,
  VaccineIncentiveApplication,
  IncentiveStatus,
  DonationPoolStats,
  ChatConversation,
  ChatMessage,
} from "@/lib/types";
import {
  initialDogListings,
  initialApplications,
  initialEscrows,
  initialVouchers,
  initialClearances,
  demoPersonas,
  initialDonations,
  initialVaccineIncentives,
  initialChatConversations,
} from "@/lib/mock-data";

interface PLFStoreContextType {
  dogs: DogListing[];
  applications: AdoptionApplication[];
  escrows: EscrowTransaction[];
  vouchers: VetVoucher[];
  clearances: VetClearance[];
  favorites: string[];
  currentUser: UserProfile;
  toasts: ToastMessage[];
  donations: Donation[];
  vaccineIncentives: VaccineIncentiveApplication[];
  donationPoolStats: DonationPoolStats;
  conversations: ChatConversation[];

  // Actions
  addDog: (dog: Omit<DogListing, "id" | "created_at" | "views" | "likes">) => DogListing;
  updateDogStatus: (dogId: string, status: DogListing["status"]) => void;
  toggleFavorite: (dogId: string) => void;
  isFavorite: (dogId: string) => boolean;
  submitApplication: (
    data: Omit<AdoptionApplication, "id" | "submitted_at" | "status" | "escrow_deposit_zar">
  ) => AdoptionApplication;
  updateApplicationStatus: (appId: string, status: ApplicationStatus, notes?: string) => void;
  payEscrow: (
    appId: string,
    paymentMethod: "PayFast" | "Ozow Instant EFT" | "Debit / Credit Card"
  ) => EscrowTransaction | null;
  releaseEscrow: (escrowId: string) => void;
  submitVetClearance: (data: Omit<VetClearance, "id" | "submitted_at" | "verified">) => VetClearance;
  verifyVetClearance: (clearanceId: string) => void;
  setCurrentUser: (user: UserProfile) => void;
  switchPersona: (role: "adopter" | "rehomer" | "admin") => void;
  addToast: (type: ToastMessage["type"], title: string, message: string) => void;
  dismissToast: (id: string) => void;
  resetToDefaults: () => void;

  // Donation & Vaccine Incentive Actions
  addDonation: (
    data: Omit<Donation, "id" | "created_at" | "transaction_ref">
  ) => Donation;
  submitVaccineIncentive: (
    data: Omit<VaccineIncentiveApplication, "id" | "submitted_at" | "status" | "subsidy_amount_zar">
  ) => VaccineIncentiveApplication;
  reviewVaccineIncentive: (
    appId: string,
    status: IncentiveStatus,
    adminNotes?: string
  ) => void;

  // Direct Adopter / Rehomer / Admin Chat Actions
  sendMessage: (conversationId: string, message: string, attachmentName?: string) => void;
  startConversation: (dogId?: string, subject?: string, initialMessage?: string) => string;
  adminReplyMessage: (conversationId: string, message: string) => void;
  markConversationRead: (conversationId: string) => void;
}

const PLFStoreContext = createContext<PLFStoreContextType | null>(null);

const STORAGE_KEY = "PLF_APP_STORAGE_V3";

export function PLFStoreProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [dogs, setDogs] = useState<DogListing[]>(initialDogListings);
  const [applications, setApplications] = useState<AdoptionApplication[]>(initialApplications);
  const [escrows, setEscrows] = useState<EscrowTransaction[]>(initialEscrows);
  const [vouchers, setVouchers] = useState<VetVoucher[]>(initialVouchers);
  const [clearances, setClearances] = useState<VetClearance[]>(initialClearances);
  const [favorites, setFavorites] = useState<string[]>(["dog-1", "dog-3"]);
  const [currentUser, setCurrentUser] = useState<UserProfile>(demoPersonas[0]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [donations, setDonations] = useState<Donation[]>(initialDonations);
  const [vaccineIncentives, setVaccineIncentives] = useState<VaccineIncentiveApplication[]>(
    initialVaccineIncentives
  );
  const [conversations, setConversations] = useState<ChatConversation[]>(
    initialChatConversations
  );

  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.dogs) setDogs(parsed.dogs);
        if (parsed.applications) setApplications(parsed.applications);
        if (parsed.escrows) setEscrows(parsed.escrows);
        if (parsed.vouchers) setVouchers(parsed.vouchers);
        if (parsed.clearances) setClearances(parsed.clearances);
        if (parsed.favorites) setFavorites(parsed.favorites);
        if (parsed.currentUser) setCurrentUser(parsed.currentUser);
        if (parsed.donations) setDonations(parsed.donations);
        if (parsed.vaccineIncentives) setVaccineIncentives(parsed.vaccineIncentives);
        if (parsed.conversations) setConversations(parsed.conversations);
      }
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          dogs,
          applications,
          escrows,
          vouchers,
          clearances,
          favorites,
          currentUser,
          donations,
          vaccineIncentives,
          conversations,
        })
      );
    } catch (e) {
      console.warn("Could not write to localStorage:", e);
    }
  }, [
    dogs,
    applications,
    escrows,
    vouchers,
    clearances,
    favorites,
    currentUser,
    donations,
    vaccineIncentives,
    conversations,
    isHydrated,
  ]);

  const addToast = useCallback(
    (type: ToastMessage["type"], title: string, message: string) => {
      const id = "toast-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6);
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleFavorite = useCallback(
    (dogId: string) => {
      setFavorites((prev) => {
        const isFav = prev.includes(dogId);
        const dog = dogs.find((d) => d.id === dogId);
        const name = dog ? dog.name : "Dog";
        if (isFav) {
          addToast("info", "Removed from Favorites", `${name} was removed from your saved list.`);
          return prev.filter((id) => id !== dogId);
        } else {
          addToast("success", "Saved to Favorites ❤️", `${name} has been added to your wishlist.`);
          return [...prev, dogId];
        }
      });
    },
    [dogs, addToast]
  );

  const isFavorite = useCallback(
    (dogId: string) => {
      return favorites.includes(dogId);
    },
    [favorites]
  );

  const addDog = useCallback(
    (newDogData: Omit<DogListing, "id" | "created_at" | "views" | "likes">) => {
      const newDog: DogListing = {
        ...newDogData,
        id: "dog-" + Date.now(),
        created_at: new Date().toISOString(),
        views: 1,
        likes: 0,
      };
      setDogs((prev) => [newDog, ...prev]);
      addToast(
        "success",
        "Listing Submitted! 🐾",
        `${newDog.name} has been submitted for PLF Admin verification.`
      );
      return newDog;
    },
    [addToast]
  );

  const updateDogStatus = useCallback(
    (dogId: string, status: DogListing["status"]) => {
      setDogs((prev) =>
        prev.map((dog) => {
          if (dog.id === dogId) {
            return { ...dog, status };
          }
          return dog;
        })
      );
      addToast("info", "Listing Status Updated", `Dog listing status changed to "${status}".`);
    },
    [addToast]
  );

  const submitApplication = useCallback(
    (
      data: Omit<AdoptionApplication, "id" | "submitted_at" | "status" | "escrow_deposit_zar">
    ) => {
      const newApp: AdoptionApplication = {
        ...data,
        id: "PLF-APP-" + Math.floor(1000 + Math.random() * 9000),
        status: "pending_admin",
        submitted_at: new Date().toISOString(),
        escrow_deposit_zar: data.dog_price_zar,
      };

      setApplications((prev) => [newApp, ...prev]);
      addToast(
        "success",
        "Application Received! 🐶",
        `Application ${newApp.id} for ${data.dog_name} submitted to PLF operations.`
      );
      return newApp;
    },
    [addToast]
  );

  const updateApplicationStatus = useCallback(
    (appId: string, status: ApplicationStatus, notes?: string) => {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id === appId) {
            return {
              ...app,
              status,
              ...(notes ? { admin_notes: notes } : {}),
            };
          }
          return app;
        })
      );

      if (status === "approved") {
        addToast(
          "success",
          "Application Approved! 🎉",
          `Application ${appId} is approved. Escrow payment can now proceed.`
        );
      } else if (status === "rejected") {
        addToast("warning", "Application Declined", `Application ${appId} has been declined.`);
      } else {
        addToast(
          "info",
          "Application Status Updated",
          `Application ${appId} is now marked as "${status}".`
        );
      }
    },
    [addToast]
  );

  const payEscrow = useCallback(
    (
      appId: string,
      paymentMethod: "PayFast" | "Ozow Instant EFT" | "Debit / Credit Card"
    ) => {
      const app = applications.find((a) => a.id === appId);
      if (!app) return null;

      const platformFee = Math.round(app.dog_price_zar * 0.1);
      const rehomerPayout = app.dog_price_zar - platformFee;

      const newEscrow: EscrowTransaction = {
        id: "PLF-ESC-" + Math.floor(1000 + Math.random() * 9000),
        application_id: app.id,
        dog_id: app.dog_id,
        dog_name: app.dog_name,
        adopter_email: app.applicant_email,
        rehomer_email: "rehomer@petloversfinders.co.za",
        amount_zar: app.dog_price_zar,
        platform_fee_zar: platformFee,
        rehomer_payout_zar: rehomerPayout,
        status: "held_in_escrow",
        payment_method: paymentMethod,
        created_at: new Date().toISOString(),
        transaction_ref: `TX-${Date.now().toString(36).toUpperCase()}-${paymentMethod
          .substring(0, 3)
          .toUpperCase()}`,
      };

      setEscrows((prev) => [newEscrow, ...prev]);

      setApplications((prev) =>
        prev.map((a) =>
          a.id === appId ? { ...a, status: "deposit_paid" as ApplicationStatus } : a
        )
      );

      setDogs((prev) =>
        prev.map((d) => (d.id === app.dog_id ? { ...d, status: "under_adoption" } : d))
      );

      const existingVoucher = vouchers.find((v) => v.dog_id === app.dog_id);
      if (!existingVoucher) {
        const newVoucher: VetVoucher = {
          id: "PLF-VCH-" + Math.floor(1000 + Math.random() * 9000),
          dog_id: app.dog_id,
          dog_name: app.dog_name,
          voucher_code: `PLF-VET-2026-${app.dog_name.toUpperCase().replace(/\s+/g, "")}`,
          discount_percent: 15,
          partner_clinic: "PLF Partner Veterinary Network (SAVC Certified)",
          expiry_date: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
          status: "active",
          issued_at: new Date().toISOString(),
        };
        setVouchers((prev) => [newVoucher, ...prev]);
      }

      addToast(
        "success",
        "Escrow Deposit Secured! 🔐",
        `R ${app.dog_price_zar.toLocaleString("en-ZA")} safely stored in PLF Trust. Vet Voucher unlocked!`
      );

      return newEscrow;
    },
    [applications, vouchers, addToast]
  );

  const releaseEscrow = useCallback(
    (escrowId: string) => {
      const escrow = escrows.find((e) => e.id === escrowId);
      if (!escrow) return;

      setEscrows((prev) =>
        prev.map((e) =>
          e.id === escrowId
            ? {
                ...e,
                status: "released_to_rehomer",
                released_at: new Date().toISOString(),
              }
            : e
        )
      );

      setDogs((prev) =>
        prev.map((d) => (d.id === escrow.dog_id ? { ...d, status: "adopted" } : d))
      );

      setApplications((prev) =>
        prev.map((a) => (a.id === escrow.application_id ? { ...a, status: "completed" } : a))
      );

      addToast(
        "success",
        "Escrow Payout Released! 💸",
        `R ${escrow.rehomer_payout_zar.toLocaleString(
          "en-ZA"
        )} disbursed to rehomer. Adoption finalized!`
      );
    },
    [escrows, addToast]
  );

  const submitVetClearance = useCallback(
    (data: Omit<VetClearance, "id" | "submitted_at" | "verified">) => {
      const newClearance: VetClearance = {
        ...data,
        id: "PLF-CLR-" + Math.floor(1000 + Math.random() * 9000),
        submitted_at: new Date().toISOString(),
        verified: false,
      };

      setClearances((prev) => [newClearance, ...prev]);

      setDogs((prev) =>
        prev.map((d) => (d.id === data.dog_id ? { ...d, status: "vet_cleared" } : d))
      );

      setVouchers((prev) =>
        prev.map((v) =>
          v.dog_id === data.dog_id ? { ...v, status: "clearance_submitted" } : v
        )
      );

      setApplications((prev) =>
        prev.map((a) =>
          a.dog_id === data.dog_id && a.status === "deposit_paid"
            ? { ...a, status: "vet_clearing" }
            : a
        )
      );

      addToast(
        "success",
        "Clearance Certificate Uploaded! 📋",
        `SAVC documents for ${data.dog_name} submitted for admin verification.`
      );

      return newClearance;
    },
    [addToast]
  );

  const verifyVetClearance = useCallback(
    (clearanceId: string) => {
      const clr = clearances.find((c) => c.id === clearanceId);
      if (!clr) return;

      setClearances((prev) =>
        prev.map((c) => (c.id === clearanceId ? { ...c, verified: true } : c))
      );

      setVouchers((prev) =>
        prev.map((v) => (v.dog_id === clr.dog_id ? { ...v, status: "verified" } : v))
      );

      setApplications((prev) =>
        prev.map((a) =>
          a.dog_id === clr.dog_id ? { ...a, status: "ready_handover" } : a
        )
      );

      addToast(
        "success",
        "SAVC Clearance Verified! 🩺",
        `Health certificate for ${clr.dog_name} approved. Ready for verified handover.`
      );
    },
    [clearances, addToast]
  );

  const switchPersona = useCallback(
    (role: "adopter" | "rehomer" | "admin") => {
      const target = demoPersonas.find((p) => p.role === role) || demoPersonas[0];
      setCurrentUser(target);
      addToast(
        "info",
        `Switched Role to ${target.role.toUpperCase()} 👤`,
        `You are now testing as ${target.name} (${target.email}).`
      );
    },
    [addToast]
  );

  // -------------------------------------------------------------
  // DONATIONS & INCENTIVE LOGIC
  // -------------------------------------------------------------

  const addDonation = useCallback(
    (data: Omit<Donation, "id" | "created_at" | "transaction_ref">) => {
      const newDonation: Donation = {
        ...data,
        id: "DON-2026-" + Math.floor(1000 + Math.random() * 9000),
        created_at: new Date().toISOString(),
        transaction_ref:
          "TX-DON-" +
          Date.now().toString(36).toUpperCase() +
          "-" +
          data.payment_method.substring(0, 3).toUpperCase(),
      };

      setDonations((prev) => [newDonation, ...prev]);

      const allocationLabel =
        data.allocated_to === "meals"
          ? "rescue meals"
          : data.allocated_to === "vaccines"
          ? "SAVC vaccinations"
          : "meals and vaccinations";

      addToast(
        "success",
        "Donation Received! 🐕❤️",
        `Thank you ${
          data.is_anonymous ? "Friend" : data.donor_name
        }! R ${data.amount_zar.toLocaleString("en-ZA")} allocated to ${allocationLabel}.`
      );

      return newDonation;
    },
    [addToast]
  );

  const submitVaccineIncentive = useCallback(
    (
      data: Omit<
        VaccineIncentiveApplication,
        "id" | "submitted_at" | "status" | "subsidy_amount_zar"
      >
    ) => {
      const newApp: VaccineIncentiveApplication = {
        ...data,
        id: "PLF-INC-" + Math.floor(1000 + Math.random() * 9000),
        status: "pending_review",
        subsidy_amount_zar: 350, // Standard R350 SAVC Rabies & 5-in-1 vaccination course
        submitted_at: new Date().toISOString(),
      };

      setVaccineIncentives((prev) => [newApp, ...prev]);

      addToast(
        "success",
        "Subsidy Application Received! 🩺",
        `Application ${newApp.id} for ${data.pet_name} queued for strict means & anti-fraud verification.`
      );

      return newApp;
    },
    [addToast]
  );

  const reviewVaccineIncentive = useCallback(
    (appId: string, status: IncentiveStatus, adminNotes?: string) => {
      setVaccineIncentives((prev) =>
        prev.map((app) => {
          if (app.id === appId) {
            const voucherCode =
              status === "approved" || status === "voucher_issued"
                ? `PLF-SUBSIDY-${app.pet_name.toUpperCase().replace(/\s+/g, "")}-${Math.floor(
                    100 + Math.random() * 900
                  )}`
                : app.voucher_code;

            return {
              ...app,
              status,
              voucher_code: voucherCode,
              ...(adminNotes ? { admin_notes: adminNotes } : {}),
              reviewed_at: new Date().toISOString(),
            };
          }
          return app;
        })
      );

      if (status === "approved" || status === "voucher_issued") {
        addToast(
          "success",
          "Vaccination Subsidy Approved! 🎉",
          `Direct SAVC Clinic voucher issued for ${appId}. Non-cash credit authorized.`
        );
      } else if (status === "declined") {
        addToast(
          "warning",
          "Subsidy Application Declined",
          `Application ${appId} was declined based on anti-fraud / means criteria.`
        );
      }
    },
    [addToast]
  );

  // Compute live donation pool statistics
  const donationPoolStats = useMemo<DonationPoolStats>(() => {
    const totalDonated = donations.reduce((sum, d) => sum + d.amount_zar, 0);
    const approvedGrantsCount = vaccineIncentives.filter(
      (i) => i.status === "approved" || i.status === "voucher_issued" || i.status === "redeemed_at_clinic"
    ).length;
    const totalGrantsValue = approvedGrantsCount * 350;

    const mealsPool = donations
      .filter((d) => d.allocated_to === "meals" || d.allocated_to === "both")
      .reduce((sum, d) => sum + (d.allocated_to === "both" ? d.amount_zar * 0.5 : d.amount_zar), 0);

    const mealsCount = Math.floor(mealsPool / 25); // R25 feeds a rescue dog
    const vaccinesCount = Math.floor(totalDonated / 350);
    const remainingPool = Math.max(0, totalDonated - totalGrantsValue);

    return {
      total_donated_zar: totalDonated,
      meals_funded_count: mealsCount,
      vaccinations_funded_count: vaccinesCount,
      active_grants_count: approvedGrantsCount,
      remaining_pool_zar: remainingPool,
    };
  }, [donations, vaccineIncentives]);

  // Direct Adopter / Rehomer / Admin Chat Actions
  const sendMessage = useCallback(
    (conversationId: string, messageText: string, attachmentName?: string) => {
      if (!messageText.trim() && !attachmentName) return;

      const newMsg: ChatMessage = {
        id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        conversation_id: conversationId,
        sender_role: currentUser.role,
        sender_name: currentUser.name,
        message: messageText.trim(),
        created_at: new Date().toISOString(),
        is_admin: currentUser.role === "admin",
        attachment_name: attachmentName,
      };

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === conversationId) {
            const isFromAdmin = currentUser.role === "admin";
            return {
              ...c,
              last_message: messageText || (attachmentName ? `📎 Attached ${attachmentName}` : ""),
              last_message_at: new Date().toISOString(),
              status: isFromAdmin ? "waiting_user" : "waiting_admin",
              unread_by_admin: isFromAdmin ? 0 : c.unread_by_admin + 1,
              unread_by_user: isFromAdmin ? c.unread_by_user + 1 : 0,
              messages: [...c.messages, newMsg],
            };
          }
          return c;
        })
      );

      addToast("success", "Message Sent", "Your message was sent to the PLF Care Team.");
    },
    [currentUser, addToast]
  );

  const adminReplyMessage = useCallback(
    (conversationId: string, messageText: string) => {
      if (!messageText.trim()) return;

      const newMsg: ChatMessage = {
        id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        conversation_id: conversationId,
        sender_role: "admin",
        sender_name: "PLF Admin Desk (Officer Mokoena)",
        message: messageText.trim(),
        created_at: new Date().toISOString(),
        is_admin: true,
      };

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === conversationId) {
            return {
              ...c,
              last_message: messageText.trim(),
              last_message_at: new Date().toISOString(),
              status: "waiting_user",
              unread_by_admin: 0,
              unread_by_user: c.unread_by_user + 1,
              messages: [...c.messages, newMsg],
            };
          }
          return c;
        })
      );

      addToast("success", "Reply Delivered", "Admin reply sent to the user.");
    },
    [addToast]
  );

  const startConversation = useCallback(
    (dogId?: string, subject?: string, initialMessage?: string): string => {
      const convId = "chat-conv-" + Date.now();
      const dog = dogId ? dogs.find((d) => d.id === dogId) : undefined;
      const effectiveSubject =
        subject || (dog ? `Adoption inquiry regarding ${dog.name}` : "General Support Inquiry");

      const initialMsgs: ChatMessage[] = initialMessage
        ? [
            {
              id: "msg-" + Date.now(),
              conversation_id: convId,
              sender_role: currentUser.role,
              sender_name: currentUser.name,
              message: initialMessage,
              created_at: new Date().toISOString(),
              is_admin: currentUser.role === "admin",
            },
          ]
        : [];

      const newConversation: ChatConversation = {
        id: convId,
        user_name: currentUser.name,
        user_email: currentUser.email,
        user_role: currentUser.role === "rehomer" ? "rehomer" : "adopter",
        dog_id: dog?.id,
        dog_name: dog?.name,
        dog_image: dog?.primary_image,
        subject: effectiveSubject,
        status: "waiting_admin",
        created_at: new Date().toISOString(),
        last_message: initialMessage || "Inquiry conversation opened.",
        last_message_at: new Date().toISOString(),
        unread_by_admin: 1,
        unread_by_user: 0,
        messages: initialMsgs,
      };

      setConversations((prev) => [newConversation, ...prev]);
      addToast(
        "success",
        "Direct Chat Opened",
        `You can now chat directly with PLF Administration regarding ${dog?.name || "your inquiry"}.`
      );
      return convId;
    },
    [currentUser, dogs, addToast]
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === conversationId) {
            if (currentUser.role === "admin") {
              return { ...c, unread_by_admin: 0 };
            } else {
              return { ...c, unread_by_user: 0 };
            }
          }
          return c;
        })
      );
    },
    [currentUser]
  );

  const resetToDefaults = useCallback(() => {
    setDogs(initialDogListings);
    setApplications(initialApplications);
    setEscrows(initialEscrows);
    setVouchers(initialVouchers);
    setClearances(initialClearances);
    setFavorites(["dog-1", "dog-3"]);
    setCurrentUser(demoPersonas[0]);
    setDonations(initialDonations);
    setVaccineIncentives(initialVaccineIncentives);
    setConversations(initialChatConversations);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    addToast("info", "Store Reset", "Demo data reset to fresh state.");
  }, [addToast]);

  return (
    <PLFStoreContext.Provider
      value={{
        dogs,
        applications,
        escrows,
        vouchers,
        clearances,
        favorites,
        currentUser,
        toasts,
        donations,
        vaccineIncentives,
        donationPoolStats,
        conversations,
        addDog,
        updateDogStatus,
        toggleFavorite,
        isFavorite,
        submitApplication,
        updateApplicationStatus,
        payEscrow,
        releaseEscrow,
        submitVetClearance,
        verifyVetClearance,
        setCurrentUser,
        switchPersona,
        addToast,
        dismissToast,
        resetToDefaults,
        addDonation,
        submitVaccineIncentive,
        reviewVaccineIncentive,
        sendMessage,
        startConversation,
        adminReplyMessage,
        markConversationRead,
      }}
    >
      {children}

      {/* Floating Global Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border text-sm transition-all duration-300 transform translate-y-0 ${
              toast.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-100"
                : toast.type === "warning"
                ? "bg-amber-950/90 border-amber-500/30 text-amber-100"
                : toast.type === "error"
                ? "bg-rose-950/90 border-rose-500/30 text-rose-100"
                : "bg-slate-900/90 border-slate-700 text-slate-100"
            }`}
          >
            <div className="flex-1">
              <div className="font-semibold">{toast.title}</div>
              <div className="mt-0.5 text-xs opacity-90 leading-relaxed">{toast.message}</div>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-xs opacity-60 hover:opacity-100 p-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </PLFStoreContext.Provider>
  );
}

export function usePLFStore() {
  const context = useContext(PLFStoreContext);
  if (!context) {
    throw new Error("usePLFStore must be used within a PLFStoreProvider");
  }
  return context;
}
