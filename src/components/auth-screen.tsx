import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { EcoFindsBrand } from './eco-finds-logo';
import { toast } from 'sonner';
import type { User } from '../App';
import { signup, login } from '../services/api';

interface AuthScreenProps {
  onLogin: (user: User, token: string) => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { token, user } = await login(email, password);
      onLogin(user, token);
      toast.success('Welcome back!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { token, user } = await signup(email, username, password);
      onLogin(user, token);
      toast.success('Account created successfully!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #CABA9C 0%, rgba(202, 186, 156, 0.8) 50%, #8A6240 100%)' }}>
      <div className="w-full max-w-md">
        {/* Unique EcoFinds Logo at Top */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-8">
            <EcoFindsBrand 
              logoSize="xl" 
              textSize="lg" 
              orientation="vertical" 
              className="filter drop-shadow-lg"
            />
          </div>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6" style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)' }}>
            <TabsTrigger value="login" style={{ color: '#102320' }}>Login</TabsTrigger>
            <TabsTrigger value="signup" style={{ color: '#102320' }}>Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card className="border-0 shadow-xl" style={{ backgroundColor: 'rgba(202, 186, 156, 0.9)' }}>
              <form onSubmit={handleLogin}>
                <CardContent className="space-y-6 pt-8 pb-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" style={{ color: '#102320' }}>Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-0 shadow-md"
                      style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" style={{ color: '#102320' }}>Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-0 shadow-md"
                      style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
                      required
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full py-3 transition-all duration-200 hover:scale-105 hover:shadow-lg" 
                    disabled={isLoading}
                    style={{ backgroundColor: '#4D2D18', color: '#CABA9C', border: 'none' }}
                  >
                    {isLoading ? 'Signing in...' : 'Login'}
                  </Button>
                </CardContent>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="signup">
            <Card className="border-0 shadow-xl" style={{ backgroundColor: 'rgba(202, 186, 156, 0.9)' }}>
              <form onSubmit={handleSignup}>
                <CardContent className="space-y-6 pt-8 pb-6">
                  <div className="space-y-2">
                    <Label htmlFor="signup-username" style={{ color: '#102320' }}>Username</Label>
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder="Choose a username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="border-0 shadow-md"
                      style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" style={{ color: '#102320' }}>Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-0 shadow-md"
                      style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" style={{ color: '#102320' }}>Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-0 shadow-md"
                      style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
                      required
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full py-3 transition-all duration-200 hover:scale-105 hover:shadow-lg" 
                    disabled={isLoading}
                    style={{ backgroundColor: '#4D2D18', color: '#CABA9C', border: 'none' }}
                  >
                    {isLoading ? 'Creating account...' : 'Sign Up'}
                  </Button>
                </CardContent>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}