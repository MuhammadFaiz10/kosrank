"use server"

import { prisma } from "@/lib/prisma"
import { CriteriaAttribute } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { calculateAndUpdateSAW } from "@/features/saw/engine"
import { syncAllRatingKecocokan } from "@/features/spk/spk"

async function refreshSawAndSpk() {
  await syncAllRatingKecocokan()
  await calculateAndUpdateSAW()

  revalidatePath("/admin/kriteria")
  revalidatePath("/admin/sub-kriteria")
  revalidatePath("/admin/perhitungan")
  revalidatePath("/admin/hasil-akhir")
  revalidatePath("/saw")
  revalidatePath("/")
  revalidatePath("/explore")
  for (const base of ["/kos", "/app/kos"]) {
    revalidatePath(base)
    revalidatePath(`${base}/alternatif`)
    revalidatePath(`${base}/kriteria`)
    revalidatePath(`${base}/sub-kriteria`)
    revalidatePath(`${base}/bobot`)
    revalidatePath(`${base}/hasil`)
  }
}

export async function createCriteria(formData: FormData) {
  await prisma.criteria.create({
    data: {
      code: formData.get("code") as string,
      name: formData.get("name") as string,
      weight: parseFloat(formData.get("weight") as string),
      attribute: formData.get("attribute") as CriteriaAttribute,
    }
  })

  await refreshSawAndSpk()
}

export async function deleteCriteria(id: string) {
  await prisma.criteria.delete({ where: { id } })

  await refreshSawAndSpk()
}

export async function createSubCriteria(formData: FormData) {
  await prisma.subCriteria.create({
    data: {
      criteriaId: formData.get("criteriaId") as string,
      name: formData.get("name") as string,
      value: formData.get("value") as string,
      score: parseInt(formData.get("score") as string),
    }
  })

  await refreshSawAndSpk()
}

export async function deleteSubCriteria(id: string) {
  await prisma.subCriteria.delete({ where: { id } })

  await refreshSawAndSpk()
}

export async function updateSubCriteria(
  id: string,
  data: { name: string; value: string; score: number }
) {
  const name = data.name.trim()
  const value = data.value.trim()
  const score = Number(data.score)

  if (!name || !value || !Number.isFinite(score)) {
    throw new Error("Data sub-kriteria tidak valid")
  }

  await prisma.subCriteria.update({
    where: { id },
    data: { name, value, score },
  })

  await refreshSawAndSpk()
}

export async function syncSelectedKos(ids: string[]) {
  await prisma.$transaction([
    prisma.kos.updateMany({ data: { dipilih: false } }),
    ...(ids.length > 0
      ? [prisma.kos.updateMany({ where: { id: { in: ids } }, data: { dipilih: true } })]
      : []),
  ])

  await refreshSawAndSpk()
}
