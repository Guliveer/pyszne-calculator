import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import IndividualCalculator from './IndividualCalculator';
import GroupCalculator from './GroupCalculator';

export default function PyszneCalculator() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Pyszne.pl Order Calculator
          </h1>
          <p className="text-lg text-gray-600">
            Calculate order costs for individuals or groups
          </p>
        </div>

        <Tabs defaultValue="individual" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-white shadow-sm">
            <TabsTrigger value="individual" className="text-base data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Individual
            </TabsTrigger>
            <TabsTrigger value="group" className="text-base data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Group
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="individual" className="mt-0">
            <IndividualCalculator />
          </TabsContent>
          
          <TabsContent value="group" className="mt-0">
            <GroupCalculator />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}