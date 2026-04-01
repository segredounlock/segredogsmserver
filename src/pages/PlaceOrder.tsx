import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, Smartphone, FileText, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

type Step = 'details' | 'review' | 'success';

const PlaceOrder = () => {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const serviceId = searchParams.get('serviceId') || '';
  const serviceName = searchParams.get('serviceName') || '';
  const serviceCredit = searchParams.get('credit') || '';
  const serviceTime = searchParams.get('time') || '';
  const serviceType = searchParams.get('type') || 'imei';

  const [step, setStep] = useState<Step>('details');
  const [imei, setImei] = useState('');
  const [model, setModel] = useState('');
  const [provider, setProvider] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  if (!authLoading && !user) {
    return (
      <Layout>
        <div className="container flex flex-col items-center justify-center py-20 gap-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">{t('order.loginRequired')}</p>
          <Button asChild><Link to="/login">{t('nav.login')}</Link></Button>
        </div>
      </Layout>
    );
  }

  if (!serviceId || !serviceName) {
    return (
      <Layout>
        <div className="container flex flex-col items-center justify-center py-20 gap-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground/50" />
          <p className="text-muted-foreground">{t('order.noService')}</p>
          <Button asChild><Link to="/services">{t('order.backToServices')}</Link></Button>
        </div>
      </Layout>
    );
  }

  const isImei = serviceType === 'imei';

  const validateImei = (value: string) => /^\d{15}$/.test(value);

  const canProceedToReview = isImei ? validateImei(imei) : true;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const action = isImei ? 'placeimeiorder' : 'placefileorder';
      const orderParams: Record<string, string> = {
        action,
        serviceid: serviceId,
        servicename: serviceName,
      };

      if (isImei) {
        orderParams.imei = imei;
        if (model) orderParams.modelid = model;
        if (provider) orderParams.providerid = provider;
      }

      const { data, error } = await supabase.functions.invoke('dhrufusion-orders', {
        body: orderParams,
      });

      if (error) throw error;

      const ref = data?.ID || data?.id || data?.ORDERID || 'N/A';
      setOrderRef(ref);
      setStep('success');
      toast({ title: t('orders.success') });
    } catch (err: any) {
      toast({
        title: t('common.error'),
        description: err.message || 'Failed to place order',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {[
        { key: 'details', label: t('order.step.details'), num: 1 },
        { key: 'review', label: t('order.step.review'), num: 2 },
        { key: 'success', label: t('order.step.confirm'), num: 3 },
      ].map((s, i) => {
        const steps: Step[] = ['details', 'review', 'success'];
        const currentIdx = steps.indexOf(step);
        const stepIdx = steps.indexOf(s.key as Step);
        const isActive = stepIdx === currentIdx;
        const isDone = stepIdx < currentIdx;

        return (
          <div key={s.key} className="flex items-center gap-2">
            {i > 0 && <div className={`h-px w-8 ${isDone || isActive ? 'bg-primary' : 'bg-muted'}`} />}
            <div className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                isDone ? 'bg-primary text-primary-foreground' :
                isActive ? 'bg-primary text-primary-foreground' :
                'bg-muted text-muted-foreground'
              }`}>
                {isDone ? <CheckCircle className="h-4 w-4" /> : s.num}
              </div>
              <span className={`hidden sm:inline text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                {s.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <Layout>
      <div className="container max-w-2xl py-12">
        <StepIndicator />

        {/* Step 1: Details */}
        {step === 'details' && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                {isImei ? <Smartphone className="h-5 w-5 text-primary" /> : <FileText className="h-5 w-5 text-primary" />}
                <Badge variant="secondary">{isImei ? t('services.imei') : t('services.file')}</Badge>
              </div>
              <CardTitle>{serviceName}</CardTitle>
              <CardDescription>
                {serviceCredit} {t('services.credits')} · {t('services.time')}: {serviceTime || 'N/A'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isImei && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="imei">{t('order.imei.label')} *</Label>
                    <Input
                      id="imei"
                      placeholder={t('order.imei.placeholder')}
                      value={imei}
                      onChange={(e) => setImei(e.target.value.replace(/\D/g, '').slice(0, 15))}
                      maxLength={15}
                      required
                    />
                    {imei && !validateImei(imei) && (
                      <p className="text-xs text-destructive">{t('order.imei.invalid')}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{t('order.imei.hint')}</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="model">{t('order.model')} ({t('order.optional')})</Label>
                    <Input
                      id="model"
                      placeholder={t('order.model.placeholder')}
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="provider">{t('order.provider')} ({t('order.optional')})</Label>
                    <Input
                      id="provider"
                      placeholder={t('order.provider.placeholder')}
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes">{t('order.notes')} ({t('order.optional')})</Label>
                <Input
                  id="notes"
                  placeholder={t('order.notes.placeholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" asChild>
                  <Link to="/services">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    {t('common.back')}
                  </Link>
                </Button>
                <Button onClick={() => setStep('review')} disabled={!canProceedToReview}>
                  {t('common.next')}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Review */}
        {step === 'review' && (
          <Card>
            <CardHeader>
              <CardTitle>{t('order.review.title')}</CardTitle>
              <CardDescription>{t('order.review.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('orders.service')}</span>
                  <span className="text-sm font-medium">{serviceName}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('order.type')}</span>
                  <Badge variant="secondary">{isImei ? 'IMEI' : 'File'}</Badge>
                </div>
                {isImei && (
                  <>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">IMEI</span>
                      <span className="text-sm font-mono">{imei}</span>
                    </div>
                  </>
                )}
                {model && (
                  <>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">{t('order.model')}</span>
                      <span className="text-sm">{model}</span>
                    </div>
                  </>
                )}
                {provider && (
                  <>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">{t('order.provider')}</span>
                      <span className="text-sm">{provider}</span>
                    </div>
                  </>
                )}
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('services.price')}</span>
                  <span className="text-sm font-bold text-primary">{serviceCredit} {t('services.credits')}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('services.time')}</span>
                  <span className="text-sm">{serviceTime || 'N/A'}</span>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep('details')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('common.back')}
                </Button>
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('common.loading')}
                    </>
                  ) : (
                    t('orders.confirm')
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Success */}
        {step === 'success' && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <h2 className="font-heading text-2xl font-bold">{t('orders.success')}</h2>
              <p className="text-muted-foreground">{t('order.success.description')}</p>
              {orderRef && orderRef !== 'N/A' && (
                <div className="rounded-lg border p-4">
                  <p className="text-xs text-muted-foreground mb-1">{t('order.reference')}</p>
                  <p className="font-mono text-lg font-bold">{orderRef}</p>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" asChild>
                  <Link to="/orders">{t('order.viewOrders')}</Link>
                </Button>
                <Button asChild>
                  <Link to="/services">{t('order.newOrder')}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default PlaceOrder;
