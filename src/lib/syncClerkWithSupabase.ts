import supabase from './supabaseClient'

export const syncClerkWithSupabase = async (user) => {
  if (!user) return

  const { id, fullName, username, primaryEmailAddress, imageUrl, primaryPhoneNumber } = user
  const email = primaryEmailAddress?.emailAddress
  const phone = primaryPhoneNumber?.phoneNumber

  await supabase.from('users').upsert(
    [
      {
        clerk_id: id,
        email: email,
        name: fullName,
        username: username,
        image_url: imageUrl,
        phone: phone,
      },
    ],
    {
      onConflict: 'clerk_id',
      ignoreDuplicates: false,
    }
  )
}
