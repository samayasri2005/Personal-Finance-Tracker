import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  UserPlus,
  Mail,
  Copy,
  Check,
  Clock,
  X,
  Settings,
  Crown,
  Shield,
  Baby,
  AlertTriangle,
  Send,
  Link as LinkIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFamilyContext } from "@/contexts/FamilyContext";
import { FamilyRole } from "@/types/family";

interface FamilyInviteSystemProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FamilyInviteSystem: React.FC<FamilyInviteSystemProps> = ({
  open,
  onOpenChange,
}) => {
  const [inviteMethod, setInviteMethod] = useState<"email" | "link">("email");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<FamilyRole>("member");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  const { toast } = useToast();
  const {
    currentFamily,
    familyMembers,
    inviteMember,
    createInviteLink,
    getPendingInvites,
  } = useFamilyContext();

  const pendingInvites = getPendingInvites?.() || [];

  const getRoleIcon = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "member":
        return <Shield className="w-4 h-4 text-blue-500" />;
      case "child":
        return <Baby className="w-4 h-4 text-purple-500" />;
    }
  };

  const getRoleDescription = (role: FamilyRole) => {
    switch (role) {
      case "admin":
        return "Can manage all family settings, budgets, and members";
      case "member":
        return "Can view and contribute to family finances, create expenses";
      case "child":
        return "Limited access to view allowances and basic information";
    }
  };

  const handleEmailInvite = async () => {
    if (!email.trim() || !role) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await inviteMember?.(email, role, message);
      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${email} successfully!`,
      });
      setEmail("");
      setMessage("");
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateLink = async () => {
    setIsLoading(true);
    try {
      const link = await createInviteLink?.(role);
      setGeneratedLink(link || "");
      toast({
        title: "Invite Link Generated",
        description: "Share this link with family members to join.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate invite link.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
      toast({
        title: "Link Copied",
        description: "Invite link copied to clipboard!",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <UserPlus className="w-5 h-5 mr-2" />
            Invite Family Members
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Invite Method Selection */}
          <div className="grid grid-cols-2 gap-4">
            <Card
              className={`cursor-pointer transition-all ${
                inviteMethod === "email"
                  ? "ring-2 ring-blue-500 bg-blue-50"
                  : "hover:bg-gray-50"
              }`}
              onClick={() => setInviteMethod("email")}
            >
              <CardContent className="p-4 text-center">
                <Mail className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-medium">Email Invitation</h3>
                <p className="text-sm text-gray-600">
                  Send direct email invite
                </p>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all ${
                inviteMethod === "link"
                  ? "ring-2 ring-blue-500 bg-blue-50"
                  : "hover:bg-gray-50"
              }`}
              onClick={() => setInviteMethod("link")}
            >
              <CardContent className="p-4 text-center">
                <LinkIcon className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-medium">Invite Link</h3>
                <p className="text-sm text-gray-600">Generate shareable link</p>
              </CardContent>
            </Card>
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <Label>Select Role</Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as FamilyRole)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role for new member" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">
                  <div className="flex items-center">
                    <Crown className="w-4 h-4 mr-2 text-yellow-500" />
                    Administrator
                  </div>
                </SelectItem>
                <SelectItem value="member">
                  <div className="flex items-center">
                    <Shield className="w-4 h-4 mr-2 text-blue-500" />
                    Member
                  </div>
                </SelectItem>
                <SelectItem value="child">
                  <div className="flex items-center">
                    <Baby className="w-4 h-4 mr-2 text-purple-500" />
                    Child
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-600">{getRoleDescription(role)}</p>
          </div>

          {/* Email Invitation Form */}
          {inviteMethod === "email" && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <Label htmlFor="message">Personal Message (Optional)</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Add a personal message to the invitation..."
                  rows={3}
                />
              </div>

              <Button
                onClick={handleEmailInvite}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Sending Invitation...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Email Invitation
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Link Generation */}
          {inviteMethod === "link" && (
            <div className="space-y-4">
              <Button
                onClick={handleGenerateLink}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Generating Link...
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-4 h-4 mr-2" />
                    Generate Invite Link
                  </>
                )}
              </Button>

              {generatedLink && (
                <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                  <Label>Share this link</Label>
                  <div className="flex gap-2">
                    <Input value={generatedLink} readOnly className="flex-1" />
                    <Button
                      variant="outline"
                      onClick={handleCopyLink}
                      className="flex-shrink-0"
                    >
                      {linkCopied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 p-2 rounded">
                    <AlertTriangle className="w-4 h-4" />
                    This link expires in 7 days and can be used once.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pending Invitations */}
          {pendingInvites.length > 0 && (
            <div className="space-y-3">
              <Label>Pending Invitations</Label>
              <div className="space-y-2">
                {pendingInvites.map((invite, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <Mail className="w-4 h-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium">{invite.email}</p>
                        <div className="flex items-center gap-2">
                          {getRoleIcon(invite.role)}
                          <span className="text-sm text-gray-600">
                            {invite.role}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Current Family Members */}
          <div className="space-y-3">
            <Label>Current Family Members ({familyMembers.length})</Label>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {familyMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50"
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={member.avatar_url || ""} />
                    <AvatarFallback>
                      {member.display_name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{member.display_name}</p>
                    <div className="flex items-center gap-2">
                      {getRoleIcon(member.role)}
                      <span className="text-sm text-gray-600">
                        {member.role}
                      </span>
                    </div>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FamilyInviteSystem;
