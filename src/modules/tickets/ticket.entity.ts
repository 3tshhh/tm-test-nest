import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../users/user.entity";
import { Event } from "../events/event.entity";

export enum TicketStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  USED = "used",
}

@Entity("tickets")
export class Ticket {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.tickets)
  @JoinColumn({ name: "userId" })
  user: User;

  @Column()
  eventId: string;

  @ManyToOne(() => Event, (event) => event.tickets)
  @JoinColumn({ name: "eventId" })
  event: Event;

  @Column("int")
  quantity: number;

  @Column("decimal", { precision: 10, scale: 2 })
  totalPrice: number;

  @Column({ type: "enum", enum: TicketStatus, default: TicketStatus.PENDING })
  status: TicketStatus;

  @Column({ nullable: true })
  bookingReference: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
