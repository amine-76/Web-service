-- DropForeignKey
ALTER TABLE "public"."Annonce" DROP CONSTRAINT "Annonce_authorId_fkey";

-- AddForeignKey
ALTER TABLE "Annonce" ADD CONSTRAINT "Annonce_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
