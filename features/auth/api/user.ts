import instance from '@/lib/axios';

export const deleteTmpUserData = async () => {
  const res = await instance.delete('/auth/clean').catch((err) => {
    throw err;
  });

  return res.data;
};
