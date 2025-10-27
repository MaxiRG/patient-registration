import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class PatientResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  phoneNumber: string;

  @Expose()
  documentPhotoUrl: string;

  @Expose()
  createdAt: Date;
}
