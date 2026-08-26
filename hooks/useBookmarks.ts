import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { propertyService } from "@/lib/services/propertyService";
import { useAuthStore } from "@/store/useAuthStore";

export const useBookmarks = () => {
  const queryClient = useQueryClient();
  const { user, updateUser, isGuest, logoutGuest } = useAuthStore();

  const { data: bookmarkedProperties = [], isLoading, isFetching } = useQuery({
    queryKey: ["bookmarked-properties"],
    queryFn: async () => {
      const result = await propertyService.getBookmarkedProperties();
      return result.items;
    },
    // Only fetch if we have a user
    enabled: !!user,
  });


  const toggleBookmarkMutation = useMutation({
    mutationFn: (propertyId: string) => propertyService.toggleBookmark(propertyId),
    onSuccess: (updatedUser, propertyId) => {
      if (updatedUser) {
        // Update local auth store user
        updateUser(updatedUser as any);
      }
      // Invalidate related queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ["bookmarked-properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
    },
    onError: (error) => {
      console.log("Error toggling bookmark:", error);
    },
  });


  const isBookmarked = (propertyId: string) => {
    // Check local user bookmarks (IDs) or the full list (from useQuery)
    if (user?.userDetails?.bookmarkedProperties) {
      return user.userDetails.bookmarkedProperties.includes(propertyId);
    }
    return bookmarkedProperties.some((p) => p.id === propertyId);
  };

  const toggleBookmark = (propertyId: string) => {
    if (isGuest) {
      Alert.alert(
        "Sign in to continue",
        "You need an account to bookmark properties.",
        [
          { text: "Sign In", onPress: () => logoutGuest({ redirectUrl: '/(auth)/sign-in' }) },
          { text: "Create Account", onPress: () => logoutGuest({ redirectUrl: '/(auth)/create-account' }) },
          { text: "Cancel", style: "cancel" },
        ]
      );
      return;
    }
    toggleBookmarkMutation.mutate(propertyId);
  };

  return {
    bookmarkedProperties,
    toggleBookmark,
    isPending: toggleBookmarkMutation.isPending,
    isLoading,
    isFetching,
    isBookmarked,
    isGuest,
  };
};
