import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Keyboard } from "react-native";
import { Search, X } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import Avatar from "@/components/custom/Avatar";
import Toast from "react-native-toast-message";
import {
  contractService,
  type Contract,
  type RelatedUser,
  type ContractParty,
} from "@/lib/services/contractService";

interface ContractNotifyUsersSectionProps {
  contract: Contract;
  notifyUserIds: string[];
  onChangeUserIds: (userIds: string[]) => void;
  readonly?: boolean;
}

interface CandidateUser {
  kind: "registered";
  id: string;
  email: string;
  name: string;
  role?: string;
  avatarUrl?: string;
  source: "search" | "contract-party-account";
}

type NotifyCandidate = CandidateUser;

function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

function partyEmailsKey(parties: ContractParty[] | undefined): string {
  return (parties ?? [])
    .map((p) => normalizeEmail(p.email))
    .filter(Boolean)
    .sort()
    .join("|");
}

const ContractNotifyUsersSection: React.FC<ContractNotifyUsersSectionProps> = ({
  contract,
  notifyUserIds,
  onChangeUserIds,
  readonly = false,
}) => {
  const [searchInput, setSearchInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isResolvingParties, setIsResolvingParties] = useState(false);
  const [searchedUsers, setSearchedUsers] = useState<RelatedUser[] | null>(null);
  const [partyMatchedUsers, setPartyMatchedUsers] = useState<RelatedUser[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  /** UserIds the editor explicitly removed — don't auto-re-add until party emails change. */
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());

  const searchInputRef = useRef(searchInput);
  searchInputRef.current = searchInput;

  const emailsKey = partyEmailsKey(contract.parties);

  // Reset dismissals when extracted party emails change.
  useEffect(() => {
    setDismissedIds(new Set());
  }, [emailsKey]);

  // After extraction: resolve party emails → registered Homello accounts.
  useEffect(() => {
    let cancelled = false;

    const resolve = async () => {
      const parties = contract.parties ?? [];
      if (parties.length === 0) {
        setPartyMatchedUsers([]);
        return;
      }

      setIsResolvingParties(true);
      try {
        const matched = await contractService.findRegisteredUsersForParties(parties);
        if (!cancelled) setPartyMatchedUsers(matched);
      } catch (err) {
        console.warn("[ContractNotifyUsers] Party user resolve error:", err);
        if (!cancelled) setPartyMatchedUsers([]);
      } finally {
        if (!cancelled) setIsResolvingParties(false);
      }
    };

    resolve();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract.id, emailsKey]);

  // Keep notifyUserIds in sync with registered party matches (unless dismissed).
  useEffect(() => {
    if (readonly || partyMatchedUsers.length === 0) return;

    const missing = partyMatchedUsers
      .map((m) => m.id)
      .filter((id) => !notifyUserIds.includes(id) && !dismissedIds.has(id));

    if (missing.length > 0) {
      onChangeUserIds([...notifyUserIds, ...missing]);
    }
  }, [partyMatchedUsers, notifyUserIds, dismissedIds, readonly, onChangeUserIds]);

  const registeredUserIdSet = useMemo(() => new Set(notifyUserIds), [notifyUserIds]);
  const partyMatchedIdSet = useMemo(
    () => new Set(partyMatchedUsers.map((u) => u.id)),
    [partyMatchedUsers],
  );

  const userLookup = useMemo(() => {
    const map = new Map<string, RelatedUser>();
    for (const u of partyMatchedUsers) map.set(u.id, u);
    for (const u of searchedUsers ?? []) {
      if (!map.has(u.id)) map.set(u.id, u);
    }
    return map;
  }, [partyMatchedUsers, searchedUsers]);

  const contractPartyCandidates = useMemo<NotifyCandidate[]>(() => {
    return partyMatchedUsers.map((u) => ({
      kind: "registered" as const,
      id: u.id,
      email: u.email,
      name: u.name || u.email,
      role: u.role,
      avatarUrl: u.avatarUrl,
      source: "contract-party-account" as const,
    }));
  }, [partyMatchedUsers]);

  const searchResultCandidates = useMemo<NotifyCandidate[]>(() => {
    if (!searchedUsers) return [];
    const matchedPartyEmails = new Set(
      contractPartyCandidates.map((c) => normalizeEmail(c.email)),
    );
    const list: NotifyCandidate[] = [];
    for (const user of searchedUsers) {
      if (!user.id || !user.email) continue;
      const key = normalizeEmail(user.email);
      if (matchedPartyEmails.has(key)) continue;
      list.push({
        kind: "registered",
        id: user.id,
        email: user.email,
        name: user.name || user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        source: "search",
      });
    }
    return list;
  }, [searchedUsers, contractPartyCandidates]);

  const visibleCandidates = useMemo<NotifyCandidate[]>(() => {
    return [...contractPartyCandidates, ...searchResultCandidates].filter(
      (c) => !registeredUserIdSet.has(c.id),
    );
  }, [contractPartyCandidates, searchResultCandidates, registeredUserIdSet]);

  const runSearch = useCallback(async (overrideQuery?: string) => {
    const raw = (overrideQuery ?? searchInputRef.current).trim();
    Keyboard.dismiss();
    if (!raw) {
      setSearchedUsers(null);
      setHasSearched(false);
      return;
    }
    try {
      setIsSearching(true);
      setHasSearched(true);
      const results = await contractService.searchUsers(raw);
      const mapped: RelatedUser[] = results.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name || u.email,
        avatarUrl: u.avatarUrl,
      }));
      setSearchedUsers(mapped);
    } catch (err: any) {
      console.warn("[ContractNotifyUsers] Search error:", err);
      setSearchedUsers([]);
      Toast.show({
        type: "error",
        text1: "User search failed",
        text2: err?.message || "Could not search registered users. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleAddCandidate = (c: NotifyCandidate) => {
    if (registeredUserIdSet.has(c.id)) return;
    setDismissedIds((prev) => {
      if (!prev.has(c.id)) return prev;
      const next = new Set(prev);
      next.delete(c.id);
      return next;
    });
    onChangeUserIds([...notifyUserIds, c.id]);
  };

  const handleRemoveUserId = (userId: string) => {
    setDismissedIds((prev) => new Set(prev).add(userId));
    onChangeUserIds(notifyUserIds.filter((id) => id !== userId));
  };

  const renderCandidateRow = (c: NotifyCandidate) => (
    <TouchableOpacity
      key={`u-${c.id}`}
      onPress={() => handleAddCandidate(c)}
      className="px-3 py-2.5 flex-row items-center justify-between"
    >
      <View className="flex-row items-center gap-3 flex-1">
        <Avatar
          img={c.avatarUrl}
          fullName={c.name || c.email}
          width={32}
          height={32}
          showDefaultAvatar={false}
          className={!c.avatarUrl ? "bg-blue-100" : undefined}
          innerClassName={!c.avatarUrl ? "text-primary font-medium text-sm" : undefined}
        />
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-2 flex-wrap">
            <CustomText size={14} className="font-medium text-gray-900 line-clamp-1">
              {c.name || c.email}
            </CustomText>
            {c.role && (
              <View className="px-1.5 py-0.5 bg-gray-100 rounded">
                <CustomText size={10} className="text-gray-600 font-medium">
                  {c.role}
                </CustomText>
              </View>
            )}
            {c.source === "contract-party-account" && (
              <View className="px-1.5 py-0.5 bg-amber-50 border border-amber-200 rounded">
                <CustomText size={9} className="text-amber-700 font-semibold">
                  PARTY
                </CustomText>
              </View>
            )}
          </View>
          <CustomText size={12} className="text-gray-500">
            {c.email}
          </CustomText>
        </View>
      </View>
      <CustomText size={12} className="font-semibold text-blue-600">
        + Add
      </CustomText>
    </TouchableOpacity>
  );

  const totalRecipients = notifyUserIds.length;

  return (
    <View className="mb-4">
      <CustomText size={14} className="font-semibold text-gray-900 mb-2">
        Notify Recipients
      </CustomText>
      <CustomText size={12} className="text-gray-500 mb-3">
        Registered users matching extracted contract-party emails are added automatically.
        Search by name or email to add more.
      </CustomText>

      {isResolvingParties && (
        <View className="flex-row items-center gap-2 mb-3 px-1">
          <ActivityIndicator size="small" color="#3B82F6" />
          <CustomText size={12} className="text-gray-500">
            Matching contract parties to registered users…
          </CustomText>
        </View>
      )}

      {!readonly && (
        <View className="mb-3">
          <View className="flex-row items-center gap-2">
            <View className="flex-1 relative">
              <Search
                size={15}
                color="#9CA3AF"
                style={{ position: "absolute", left: 12, top: 14, zIndex: 1 }}
              />
              <TextInput
                className="border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-gray-900 bg-white text-sm"
                placeholder="Search by name or email..."
                value={searchInput}
                onChangeText={(text) => {
                  setSearchInput(text);
                  if (!text.trim()) {
                    setSearchedUsers(null);
                    setHasSearched(false);
                  }
                }}
                onSubmitEditing={(e) => runSearch(e.nativeEvent.text)}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                editable={!isSearching}
              />
              {isSearching && (
                <View className="absolute right-3 top-3">
                  <ActivityIndicator size="small" color="#3B82F6" />
                </View>
              )}
            </View>
            <TouchableOpacity
              onPress={() => runSearch()}
              disabled={isSearching || !searchInput.trim()}
              activeOpacity={0.85}
              className={`h-10 px-4 rounded-lg flex-row items-center justify-center bg-[#254BFF] ${
                isSearching || !searchInput.trim() ? "opacity-60" : ""
              }`}
              style={{ flexShrink: 0 }}
              accessibilityRole="button"
              accessibilityLabel="Search users"
            >
              {isSearching ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <CustomText size={13} className="font-semibold text-white">
                  Search
                </CustomText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!readonly && visibleCandidates.length > 0 && (
        <View className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 max-h-64 overflow-hidden">
          <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
            {visibleCandidates.map((c) => renderCandidateRow(c))}
          </ScrollView>
        </View>
      )}

      {!readonly && hasSearched && !isSearching && visibleCandidates.length === 0 && (
        <View className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-3">
          <CustomText size={12} className="text-gray-500 text-center">
            {`No registered users matched “${searchInput.trim()}”. Try another name or email.`}
          </CustomText>
        </View>
      )}

      <CustomText
        size={11}
        className="font-semibold text-gray-400 tracking-wider mb-2 uppercase"
      >
        SELECTED RECIPIENTS ({totalRecipients})
      </CustomText>

      {totalRecipients > 0 ? (
        <View className="gap-2">
          {notifyUserIds.map((uid) => {
            const user = userLookup.get(uid);
            const isPartyMatch = partyMatchedIdSet.has(uid);
            const name = user?.name || user?.email || `User ${uid.slice(0, 8)}…`;
            const email = user?.email;
            const role = user?.role;
            return (
              <View
                key={uid}
                className="bg-white border border-gray-200 rounded-xl p-2.5 flex-row items-center justify-between shadow-xs"
              >
                <View className="flex-row items-center gap-2.5 flex-1 min-w-0 mr-2">
                  <Avatar
                    img={user?.avatarUrl}
                    fullName={name}
                    width={32}
                    height={32}
                    showDefaultAvatar={false}
                    className={!user?.avatarUrl ? "bg-blue-100" : undefined}
                    innerClassName={!user?.avatarUrl ? "text-blue-700 font-bold text-xs" : undefined}
                  />
                  <View className="flex-1 min-w-0">
                    <View className="flex-row items-center gap-1.5 flex-wrap">
                      <CustomText
                        size={13}
                        className="font-semibold text-gray-900"
                        numberOfLines={1}
                      >
                        {name}
                      </CustomText>
                      {role && (
                        <View className="bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md">
                          <CustomText size={10} className="text-blue-700 font-semibold">
                            {role}
                          </CustomText>
                        </View>
                      )}
                      <View
                        className={
                          isPartyMatch
                            ? "bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md"
                            : "bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-md"
                        }
                      >
                        <CustomText
                          size={9}
                          className={
                            isPartyMatch
                              ? "text-amber-700 font-semibold"
                              : "text-green-700 font-semibold"
                          }
                        >
                          {isPartyMatch ? "PARTY" : "USER"}
                        </CustomText>
                      </View>
                    </View>
                    {email && (
                      <CustomText
                        size={11}
                        className="text-gray-500 mt-0.5"
                        numberOfLines={1}
                      >
                        {email}
                      </CustomText>
                    )}
                  </View>
                </View>
                {!readonly && (
                  <TouchableOpacity
                    onPress={() => handleRemoveUserId(uid)}
                    className="w-7 h-7 bg-gray-100 rounded-full items-center justify-center"
                    hitSlop={8}
                    accessibilityLabel="Remove recipient"
                  >
                    <X size={14} color="#6B7280" />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      ) : (
        <View className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <CustomText size={13} className="text-gray-400 text-center">
            {isResolvingParties
              ? "Looking up registered contract parties…"
              : "No recipients selected for notifications"}
          </CustomText>
        </View>
      )}
    </View>
  );
};

export default ContractNotifyUsersSection;
