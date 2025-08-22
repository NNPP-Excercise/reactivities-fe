import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProfile, getProfilePhotos } from "@/libs/api/profile";
import { ACCOUNT_QUERY_KEY } from "./useAccount";
import { useMemo } from "react";
import agent from "../api/agent";

const PROFILE_QUERY_KEY = {
  all: ["profiles"],
  profile: (id?: string) => [...PROFILE_QUERY_KEY.all, id],
  photos: (id?: string) => [...PROFILE_QUERY_KEY.profile(id), "photos"],
};

export const useProfile = (id?: string) => {
  const queryClient = useQueryClient();
  const user = queryClient.getQueryData<User>(ACCOUNT_QUERY_KEY.user());

  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: PROFILE_QUERY_KEY.profile(id as string),
    queryFn: () => getProfile(id as string),
    enabled: !!id,
  });

  const { data: photos, isLoading: isLoadingPhotos } = useQuery({
    queryKey: PROFILE_QUERY_KEY.photos(id as string),
    queryFn: () => getProfilePhotos(id as string),
    enabled: !!id,
  });

  const { mutateAsync: uploadPhoto, isPending: isUploadingPhoto } = useMutation(
    {
      mutationFn: async (file: Blob) => {
        const formData = new FormData();

        formData.append("file", file);
        const response = await agent.post<Photo>("/profiles/photo", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        return response.data;
      },
      onMutate: async (photo) => {
        await queryClient.cancelQueries({ queryKey: PROFILE_QUERY_KEY.photos(id) });
        const previousPhotos = queryClient.getQueryData<Photo[]>(PROFILE_QUERY_KEY.photos(id));
        
        const tempPhoto: Photo = {
          id: `temp-${Date.now()}`,
          url: URL.createObjectURL(photo),
          isMain: false
        };
        
        queryClient.setQueryData(PROFILE_QUERY_KEY.photos(id), (old: Photo[] | undefined) => {
          if (!old) return [tempPhoto];
          return [...old, tempPhoto];
        });
        return { previousPhotos };
      },
      onError: (_,photo,context) => {
        queryClient.setQueryData(PROFILE_QUERY_KEY.photos(id), context?.previousPhotos);
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: PROFILE_QUERY_KEY.photos(id),
        });
      },
    }
  );

  const { mutate: setMainPhoto, isPending: isSettingMainPhoto } = useMutation({
    mutationFn: async (id: string) => {
      const response = await agent.put(`/profiles/photo/${id}/main`);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY.all });
      await queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY.user() });
    },
  });


  const { mutate: deletePhoto, isPending: isDeletingPhoto } = useMutation({
    mutationFn: async (id: string) => {
      const response = await agent.delete(`/profiles/photo/${id}`);
      return response.data;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: PROFILE_QUERY_KEY.photos(id) });
      const previousPhotos = queryClient.getQueryData<Photo[]>(PROFILE_QUERY_KEY.photos(id));
      queryClient.setQueryData(PROFILE_QUERY_KEY.photos(id), (data: Photo[]) => {
        if (!data) return [];
        return data.filter((photo) => photo.id !== id);
      });
      return { previousPhotos };
    },
    onError: (_, id, context) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY.photos(id), context?.previousPhotos);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY.all });
    },
  });

  const isCurrentUser = useMemo(() => {
    if (!user || !profile) return false;
    return user?.id === profile?.id;
  }, [user, profile]);

  return {
    profile,
    isLoadingProfile,
    photos,
    isLoadingPhotos,
    isCurrentUser,
    uploadPhoto,
    isUploadingPhoto,
    setMainPhoto,
    isSettingMainPhoto,
    deletePhoto,
    isDeletingPhoto,
  };
};
