"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { CriteriaAttribute } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { calculateAndUpdateSAW } from "@/features/saw/engine"
import { syncAllRatingKecocokan } from "@/features/spk/spk"

async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) {
    throw new Error("Silakan masuk terlebih dahulu.")
  }
}

function revalidateSawPages() {
  revalidatePath("/admin/kriteria")
  revalidatePath("/admin/sub-kriteria")
  revalidatePath("/rekomendasi")
  revalidatePath("/")
}

export async function createCriteria(formData: FormData) {
  await requireUser()

  await prisma.criteria.create({
    data: {
      code: formData.get("code") as string,
      name: formData.get("name") as string,
      weight: parseFloat(formData.get("weight") as string),
      attribute: formData.get("attribute") as CriteriaAttribute,
    }
  })
  
  await syncAllRatingKecocokan()
  await calculateAndUpdateSAW()
  
  revalidateSawPages()
}

export async function deleteCriteria(id: string) {
  await requireUser()

  await prisma.criteria.delete({ where: { id } })
  
  await calculateAndUpdateSAW()
  
  revalidateSawPages()
}

export async function createSubCriteria(formData: FormData) {
  await requireUser()

  await prisma.subCriteria.create({
    data: {
      criteriaId: formData.get("criteriaId") as string,
      name: formData.get("name") as string,
      value: formData.get("value") as string,
      score: parseInt(formData.get("score") as string),
    }
  })
  
  await calculateAndUpdateSAW()
  
  revalidateSawPages()
}

export async function deleteSubCriteria(id: string) {
  await requireUser()

  await prisma.subCriteria.delete({ where: { id } })
  
  await calculateAndUpdateSAW()
  
  revalidateSawPages()
}
