import { API_CLIENT } from '@/services/api'

export async function createScan(url: string) {
  const res = await API_CLIENT.v1.scan.$post({
    json: {
      url,
    },
  })

  return await res.json()
}

export async function cancelScan(id: string) {
  const res = await API_CLIENT.v1.scan[':id'].cancel.$post({
    param: {
      id,
    },
  })

  return await res.json()
}
