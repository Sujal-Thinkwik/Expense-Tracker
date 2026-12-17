"use client";

import { getErrorMessage, getFieldErrors } from "@/services/getErrorMessage";
import { useUpdateProfileMutation } from "@/services/user.service";
import type { IUserProfile } from "@/store/app/auth.slice";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, Button, Group, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";
import { Controller, useForm } from "react-hook-form";
import { IoMailOutline } from "react-icons/io5";
import { toast } from "sonner";
import { type ProfileFormValues, profileFormSchema } from "../shared/settings.schema";

const memberSince = (createdAt?: string | null) =>
  createdAt
    ? new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(createdAt))
    : null;

/** Change first and last name. The email is shown but can't be changed. */
const ProfileForm = ({ user }: { user: IUserProfile }) => {
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();

  const { control, handleSubmit, reset, setError, formState } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const response = await updateProfile(values).unwrap();
      toast.success(response.message);
      reset(values); // the saved values become the new "unchanged" state
    } catch (error) {
      const details = getFieldErrors(error);
      if (details.firstName) setError("firstName", { message: details.firstName });
      if (details.lastName) setError("lastName", { message: details.lastName });
      toast.error(getErrorMessage(error, "Could not update your profile"));
    }
  };

  const since = memberSince(user.createdAt);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Group gap="md" wrap="nowrap">
          <Avatar color="primary" size={56} radius="xl">
            {user.firstName.charAt(0)}
            {user.lastName.charAt(0)}
          </Avatar>
          <div>
            <Text fw={700}>
              {user.firstName} {user.lastName}
            </Text>
            {since && (
              <Text fz="sm" c="dimmed">
                Member since {since}
              </Text>
            )}
          </div>
        </Group>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Controller
            name="firstName"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput label="First name" {...field}  placeholder="First name" error={fieldState.error?.message} />
            )}
          />
          <Controller
            name="lastName"
            control={control}
            render={({ field, fieldState }) => (
              <TextInput label="Last name" {...field} placeholder="Last name" error={fieldState.error?.message} />
            )}
          />
        </SimpleGrid>

        <TextInput
          label="Email"
          value={user.email}
          readOnly
          disabled
          leftSection={<IoMailOutline size={16} />}
          description="Your email is used to sign in and can't be changed."
        />

        <Group justify="flex-end">
          <Button
            variant="default"
            onClick={() => reset()}
            disabled={!formState.isDirty || isLoading}
          >
            Reset
          </Button>
          <Button type="submit" loading={isLoading} disabled={!formState.isDirty}>
            Save changes
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

export default ProfileForm;
