"use client";

import { Loader2, Upload } from "lucide-react";
import { useFormStatus } from "react-dom";

import { DOCUMENT_TYPES, LABELS } from "@/lib/admin/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileDropzone } from "@/components/ui/file-dropzone";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" variant="outline" disabled={pending} className="w-fit self-end">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      Ajouter
    </Button>
  );
}

export function DocumentUploadForm({ action }: { action: (formData: FormData) => void | Promise<void> }) {
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="doc-name">Nom du document</Label>
          <Input id="doc-name" name="name" required minLength={2} placeholder="Bail signé 2026" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Type</Label>
          <Select name="type" defaultValue="bail">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOCUMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {LABELS.documentType[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <FileDropzone id="doc-file" name="file" required maxSizeLabel="Taille max 8 Mo" />

      <SubmitButton />
    </form>
  );
}
